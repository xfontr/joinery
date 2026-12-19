import { describe, expect, it } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";
import { nextLoaded } from "./nextLoaded";

const PHOTOS = ["a", "b", "c", "d"].map(
    (name) =>
        ({
            src: `https://ik.imagekit.io/alba/home/${name}.jpg`,
            alt: "",
            width: 1200,
            height: 1600,
            featured: false,
        }) satisfies Photo,
);

const loaded = (...indexes: number[]) => new Set(indexes.map((index) => PHOTOS[index]!.src));

describe("nextLoaded", () => {
    it("skips a rendition still loading instead of showing it half drawn", () => {
        expect(nextLoaded(PHOTOS, 0, loaded(0, 2, 3))).toBe(2);
    });

    it("wraps past the last photo back to the first", () => {
        expect(nextLoaded(PHOTOS, 3, loaded(0, 3))).toBe(0);
    });

    it("stays put while nothing else has loaded, since the current photo is the only one ready", () => {
        expect(nextLoaded(PHOTOS, 1, loaded(1))).toBeUndefined();
    });
});
