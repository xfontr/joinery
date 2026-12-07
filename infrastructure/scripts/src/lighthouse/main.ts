import { requireEnv } from "../shared/adapters/actions.ts";
import { createComment, listComments, updateComment } from "../shared/adapters/comments.ts";
import { readReports } from "./adapters/reports.ts";
import { commentBody, ownComment } from "./domain/compare.ts";

export const main = (): void => {
    const app = requireEnv("APP");
    const repo = requireEnv("GITHUB_REPOSITORY");
    const pr = requireEnv("PR");
    const runs = Number(requireEnv("RUNS"));

    const body = commentBody({
        app,
        baseline: requireEnv("BASELINE"),
        preview: requireEnv("PREVIEW"),
        before: readReports("baseline", runs),
        after: readReports("preview", runs),
    });

    const existing = ownComment(listComments(repo, pr), app);
    if (existing) updateComment(repo, existing.id, body);
    else createComment(repo, pr, body);
};
