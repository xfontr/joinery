import { describe, expect, it } from "vitest";
import isSegmentSafe from "./isSegmentSafe";

describe("isSegmentSafe", () => {
    it.each(["en-GB", "es_ES", "A-B_c-9"])("accepts the safe segment %j", (segment) => {
        expect(isSegmentSafe(segment)).toBe(true);
    });

    it.each(["../etc", "a/b", "a.b", "café", "%2F"])("rejects the unsafe segment %j", (segment) => {
        expect(isSegmentSafe(segment)).toBe(false);
    });

    it("rejects empty and missing segments", () => {
        expect(isSegmentSafe("")).toBe(false);
        expect(isSegmentSafe(undefined)).toBe(false);
    });
});
