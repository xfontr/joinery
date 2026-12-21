import { run } from "./run.ts";

/** The checked-out branch, or an empty string on a detached head or outside a repo. */
export const currentBranch = async (root: string): Promise<string> => {
    const outcome = await run("git", ["branch", "--show-current"], root);
    return outcome.ok ? outcome.stdout.trim() : "";
};
