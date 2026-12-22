import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { inherit } from "../../shared/adapters/exec.ts";
import { at, repoRoot } from "../../shared/adapters/git.ts";
import { out } from "../../shared/adapters/io.ts";
import type { NxRun } from "../domain/runs.ts";

export const nx = (args: readonly string[]): number | null =>
    inherit(at("node_modules", ".bin", "nx"), [...args], repoRoot());

export const docsMapCheck = (): number | null =>
    inherit("pnpm", ["-C", repoRoot(), "docs:map", "--check"]);

export const invariantsCheck = (): number | null =>
    inherit("pnpm", ["-C", repoRoot(), "invariants:check"]);

/** The cache folder is `~/.nx/<workspace hash>/cache` unless configured, so ask Nx for it. */
const cacheDir = (): string =>
    (createRequire(at("package.json"))("nx/src/utils/cache-directory") as { cacheDir: string })
        .cacheDir;

let warned = false;

/** Fails open: a run with no `run.json` records nothing; a cache folder Nx stopped exposing warns once. */
export const lastRun = (): NxRun | undefined => {
    let folder: string;

    try {
        folder = cacheDir();
    } catch (cause) {
        if (!warned)
            out.warn(`Nx's cache folder moved, so no task times are recorded: ${String(cause)}`);
        warned = true;

        return undefined;
    }

    try {
        return JSON.parse(readFileSync(join(folder, "run.json"), "utf8")) as NxRun;
        // eslint-disable-next-line joinery/no-silent-catch -- telemetry: a run.json Nx hasn't written, or is mid-writing, leaves the run untimed
    } catch {
        return undefined;
    }
};
