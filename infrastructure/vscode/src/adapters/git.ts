import { dirname } from "node:path";
import { run, type Outcome } from "./run.ts";

/** The checked-out branch, or an empty string on a detached head or outside a repo. */
export const currentBranch = async (root: string): Promise<string> => {
    const outcome = await run("git", ["branch", "--show-current"], root);

    return outcome.ok ? outcome.stdout.trim() : "";
};

/** The main checkout, which owns `.claude/worktrees`, even when the window is on a worktree. */
export const mainCheckout = async (root: string): Promise<string> => {
    const outcome = await run(
        "git",
        ["rev-parse", "--path-format=absolute", "--git-common-dir"],
        root,
    );

    return outcome.ok ? dirname(outcome.stdout.trim()) : root;
};

export const addWorktree = (main: string, path: string): Promise<Outcome> =>
    run("git", ["worktree", "add", path, "origin/master"], main);
