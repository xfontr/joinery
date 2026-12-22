import { annotate, requireEnv, setOutput, summarise } from "../shared/adapters/actions.ts";
import {
    createComment,
    deleteComment,
    listComments,
    updateComment,
} from "../shared/adapters/comments.ts";
import { readFile, readRepoFile, repoFileExists, writeContext } from "./adapters/files.ts";
import { changedFiles, diffOf, isText } from "./adapters/git.ts";
import { planComment, RESOLVED_BODY } from "./domain/comment.ts";
import { boundDocumentation, documentationPaths, isPublicSurface } from "./domain/context.ts";

const MAX_DIFF_CHARACTERS = 60_000;
const MAX_DOCUMENTATION_CHARACTERS = 30_000;
const HEADING = "### Focused documentation review\n";

const skip = (reason: string, summary: string): void => {
    setOutput("eligible", "false");
    setOutput("skip_reason", reason);
    summarise(`${HEADING}\nSkipped: ${summary}`);
};

export const prepare = (): void => {
    const base = requireEnv("BASE_SHA");
    const head = requireEnv("HEAD_SHA");
    const changed = changedFiles(base, head);
    writeContext("changed-files.txt", `${changed.join("\n")}\n`);

    const relevant = changed.filter(isPublicSurface);

    if (relevant.length === 0) {
        skip(
            "The changed files do not touch a documented public surface.",
            "the deterministic eligibility gate found no documented public-surface change.",
        );

        return;
    }

    const diff = diffOf(
        base,
        head,
        relevant.filter((file) => isText(base, head, file)),
    );

    writeContext("diff.patch", diff);

    if (diff.length > MAX_DIFF_CHARACTERS) {
        const size = `${diff.length} characters, above the ${MAX_DIFF_CHARACTERS}-character review bound.`;
        skip(`The relevant diff is ${size}`, `the relevant diff is ${size}`);

        return;
    }

    const documents = documentationPaths(changed, repoFileExists).map((path) => ({
        path,
        content: readRepoFile(path),
    }));

    const { text, truncated } = boundDocumentation(documents, MAX_DOCUMENTATION_CHARACTERS);
    writeContext("documentation.txt", text);

    setOutput("eligible", "true");
    setOutput("skip_reason", "");

    const bounds =
        truncated === 0
            ? "Documentation context is within bounds."
            : `Bounded ${truncated} of ${documents.length} documentation file(s) so every applicable file remains represented.`;

    summarise(`${HEADING}\nEligible: ${relevant.length} changed public-surface file(s). ${bounds}`);
};

const removeOrResolve = (repo: string, id: number): void => {
    try {
        deleteComment(repo, id);
    } catch {
        updateComment(repo, id, RESOLVED_BODY);
    }
};

export const comment = (): void => {
    const repo = requireEnv("GITHUB_REPOSITORY");
    const pr = requireEnv("PR_NUMBER");
    const response = readFile(requireEnv("RESPONSE_FILE"));
    const plan = planComment(response, listComments(repo, pr));

    switch (plan.kind) {
        case "clear": {
            for (const id of plan.ids) removeOrResolve(repo, id);
            annotate("notice", "Focused documentation review completed with no drift detected.");
            summarise("Completed: no documentation drift detected.");

            return;
        }

        case "malformed": {
            annotate(
                "warning",
                "The advisory response did not match the expected format; no PR comment was posted.",
            );

            return;
        }

        case "post": {
            if (plan.update === undefined) createComment(repo, pr, plan.body);
            else updateComment(repo, plan.update, plan.body);
            for (const id of plan.remove) deleteComment(repo, id);
            annotate(
                "notice",
                "Focused documentation review completed and synchronized its PR comment.",
            );
            summarise("Completed: documentation findings were synchronized to the PR comment.");
        }
    }
};
