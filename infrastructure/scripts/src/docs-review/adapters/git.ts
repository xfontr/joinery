import { assertNotFlagLike } from "../../shared/adapters/exec.ts";
import { at, git } from "../../shared/adapters/git.ts";

const refs = (base: string, head: string): [string, string] => [
    assertNotFlagLike(base, "base"),
    assertNotFlagLike(head, "head"),
];

export const changedFiles = (base: string, head: string): string[] =>
    git("diff", "--name-only", "-z", ...refs(base, head), "--")
        .split("\0")
        .filter(Boolean);

/** Git reports a binary file's numstat as `-\t-`. */
export const isText = (base: string, head: string, file: string): boolean =>
    !git("diff", "--numstat", ...refs(base, head), "--", at(file)).startsWith("-\t-\t");

/** `git` trims its output, and a patch without its final newline is malformed. */
export const diffOf = (base: string, head: string, files: string[]): string =>
    files.length === 0
        ? ""
        : `${git(
              "diff",
              "--no-ext-diff",
              "--unified=3",
              ...refs(base, head),
              "--",
              ...files.map((file) => at(file)),
          )}\n`;
