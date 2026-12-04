import { describe, expect, it } from "vitest";
import { runLabel } from "./runLabel.ts";

describe("runLabel", () => {
    it.each([
        ["apply", "Bulk apply"],
        ["dry-run", "Dry run"],
        ["restore", "Bulk restore"],
    ] as const)("names a finished %s run by its kind", (kind, label) => {
        expect(runLabel({ kind })).toBe(label);
    });

    it("says when a run stopped before every article, so a partial report never reads as done", () => {
        expect(runLabel({ kind: "apply", incomplete: true })).toBe("Bulk apply (incomplete)");
    });
});
