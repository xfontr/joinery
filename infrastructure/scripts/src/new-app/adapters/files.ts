import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { at } from "../../shared/adapters/git.ts";

const BOUNDARIES = "packages/configs/src/eslint/lib/boundaries.ts";

export const appExists = (name: string): boolean => existsSync(at("apps", name));

export const writeApp = (name: string, files: Record<string, string>): void => {
    for (const [path, text] of Object.entries(files)) {
        const target = at("apps", name, path);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, text);
    }
};

export const readBoundaries = (): string => readFileSync(at(BOUNDARIES), "utf8");

export const writeBoundaries = (text: string): void => {
    writeFileSync(join(at(), BOUNDARIES), text);
};
