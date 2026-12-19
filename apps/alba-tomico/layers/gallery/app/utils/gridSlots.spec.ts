import { describe, expect, it } from "vitest";
import { gridSlots } from "./gridSlots";

describe("gridSlots", () => {
    it("leaves the old site's gaps between items, so the grid keeps its rhythm", () => {
        expect(gridSlots(["a", "b", "c", "d"])).toEqual(["a", "b", null, "c", null, "d"]);
    });

    it("ends on the last item, so no trailing gap pushes the page longer", () => {
        expect(gridSlots(["a", "b"])).toEqual(["a", "b"]);
    });

    it("places every item of a folder longer than the pattern, repeating its gaps", () => {
        const items = Array.from({ length: 250 }, (_, index) => index);

        expect(gridSlots(items).filter((slot) => slot !== null)).toEqual(items);
    });

    it("renders nothing for an empty view", () => {
        expect(gridSlots([])).toEqual([]);
    });
});
