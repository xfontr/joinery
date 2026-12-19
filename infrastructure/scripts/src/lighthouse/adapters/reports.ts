import { readFileSync } from "node:fs";
import { at } from "../../shared/adapters/git.ts";
import type { Report } from "../domain/compare.ts";

/** The workflow writes `reports/<side>-<run>.json` at the repo root, runs counted from 1. */
export const readReports = (side: "baseline" | "preview", runs: number): Report[] =>
    Array.from(
        { length: runs },
        (_, index) =>
            JSON.parse(readFileSync(at("reports", `${side}-${index + 1}.json`), "utf8")) as Report,
    );
