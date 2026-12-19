import { describe, expect, it } from "vitest";
import { countBy, recordId } from "./records.ts";

describe("countBy", () => {
    it("shows a zero for a value nothing carries and skips a missing one", () => {
        expect(countBy(["open", "fixed"], ["open", null, "open"])).toEqual({ open: 2, fixed: 0 });
    });
});

describe("recordId", () => {
    it("keeps only the filename, which is what the record's route carries", () => {
        expect(recordId("docs/audits/2026-09-25-portal.md")).toBe("2026-09-25-portal");
    });
});
