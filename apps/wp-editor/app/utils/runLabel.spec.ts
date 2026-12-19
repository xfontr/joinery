import { describe, expect, it } from "vitest";
import { runLabel, runText } from "./runLabel.ts";

const t = (key: string, params?: Record<string, unknown>) =>
    params ? `${key} ${JSON.stringify(params)}` : key;

describe("runLabel", () => {
    it.each([
        ["apply", "run.apply.name"],
        ["dry-run", "run.dryRun.name"],
        ["restore", "run.restore.name"],
    ] as const)("names a finished %s run by its kind", (kind, message) => {
        expect(runLabel(t, { kind })).toBe(message);
    });

    it("says when a run stopped before every article, so a partial report never reads as done", () => {
        expect(runLabel(t, { kind: "apply", incomplete: true })).toBe(
            'run.incomplete {"name":"run.apply.name"}',
        );
    });

    it("words what a restore did to an article apart from what an apply did", () => {
        expect(runText(t, "restore", "ok")).not.toBe(runText(t, "apply", "ok"));
    });
});
