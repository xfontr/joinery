import { describe, expect, it } from "vitest";
import { articleTotal } from "./articleTotal";

describe("articleTotal", () => {
    it("adds up every format, and is zero before the listing has loaded", () => {
        expect(
            articleTotal([
                { value: "articulo", count: 30 },
                { value: "comentario", count: 12 },
            ]),
        ).toBe(42);
        expect(articleTotal(undefined)).toBe(0);
    });
});
