import { describe, expect, it } from "vitest";
import { wallField } from "./wallField";

describe("wallField", () => {
    it("puts the first people in the corner the close-up shows, so the zoom lands on them", () => {
        const field = wallField(["a", "b", "c", "d", "e", "f", "g", "h"], 4, 2, 2);

        expect([field.slice(0, 4), field.slice(4)]).toEqual([
            ["c", "d", "a", "b"],
            ["e", "f", "g", "h"],
        ]);
    });

    it("repeats a list shorter than the wall, so no cell is left empty", () => {
        const field = wallField(["a", "b"], 3, 2, 3);

        expect(field.every(Boolean)).toBe(true);
        expect(field).toHaveLength(6);
    });

    it("is empty with nobody to show", () => {
        expect(wallField([], 4, 2, 2)).toEqual([]);
    });
});
