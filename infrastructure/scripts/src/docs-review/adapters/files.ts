import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { at } from "../../shared/adapters/git.ts";

/** The prompt file in `.github/prompts/docs-review.prompt.yml` reads its inputs from here. */
const CONTEXT_DIR = ".github/docs-review-context";

/** Writes one input file for the prompt, creating the folder the first time. */
export const writeContext = (name: string, content: string): void => {
    mkdirSync(at(CONTEXT_DIR), { recursive: true });
    writeFileSync(at(CONTEXT_DIR, name), content);
};

export const repoFileExists = (path: string): boolean => existsSync(at(path));

export const readRepoFile = (path: string): string => readFileSync(at(path), "utf8");

export const readFile = (path: string): string => readFileSync(path, "utf8");
