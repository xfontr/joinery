import { describe, expect, it } from "vitest";
import { carouselOffset } from "./carouselOffset";

describe("carouselOffset", () => {
    it("pushes a short view name's carousel further out than a long one's", () => {
        expect(carouselOffset("work")).toBe("-95%");
        expect(carouselOffset("still-life")).toBe("-58%");
    });

    it.each([
        ["a", "-95%"],
        ["a-very-long-view-name", "-45%"],
    ])("clamps %s to the range the old menu used", (view, offset) => {
        expect(carouselOffset(view)).toBe(offset);
    });
});
