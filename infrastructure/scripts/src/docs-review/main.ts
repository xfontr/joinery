import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { at } from "../shared/adapters/git.ts";
import { annotate, requireEnv, setOutput, summarise } from "../shared/adapters/actions.ts";
import {
    createComment,
    deleteComment,
    listComments,
    updateComment,
} from "../shared/adapters/comments.ts";
import { changedFiles, diffOf, isText } from "./adapters/git.ts";
import { planComment, RESOLVED_BODY } from "./domain/comment.ts";
import { boundDocumentation, documentationPaths, isPublicSurface } from "./domain/context.ts";

/** The prompt file in `.github/prompts/docs-review.prompt.yml` reads its inputs from here. */
const CONTEXT_DIR = ".github/docs-review-context";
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
    const write = (name: string, content: string): void =>
        writeFileSync(at(CONTEXT_DIR, name), content);

    mkdirSync(at(CONTEXT_DIR), { recursive: true });

    const changed = changedFiles(base, head);
    write("changed-files.txt", `${changed.join("\n")}\n`);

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
    write("diff.patch", diff);
    if (diff.length > MAX_DIFF_CHARACTERS) {
        const size = `${diff.length} characters, above the ${MAX_DIFF_CHARACTERS}-character review bound.`;
        skip(`The relevant diff is ${size}`, `the relevant diff is ${size}`);
        return;
    }

    const documents = documentationPaths(changed, (path) => existsSync(at(path))).map((path) => ({
        path,
        content: readFileSync(at(path), "utf8"),
    }));
    const { text, truncated } = boundDocumentation(documents, MAX_DOCUMENTATION_CHARACTERS);
    write("documentation.txt", text);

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
    const response = readFileSync(requireEnv("RESPONSE_FILE"), "utf8");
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
