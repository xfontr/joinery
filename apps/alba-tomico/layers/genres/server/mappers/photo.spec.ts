import { describe, expect, it } from "vitest";
import { fakePhoto } from "@joinery/content/testing";
import { toPhoto, toPhotos } from "./photo";

describe("toPhoto", () => {
    it("sends the English alt, never the other locales'", () => {
        expect(toPhoto(fakePhoto({ alt: { es: "Retrato", en: "Portrait" } })).alt).toBe("Portrait");
    });

    it("leaves the alt empty when ImageKit holds none, so the page renders the default alt", () => {
        expect(toPhoto(fakePhoto({ alt: { es: "Retrato" } })).alt).toBe("");
    });

    it("carries the size ImageKit measured, which the scatter and the renditions are cut from", () => {
        expect(toPhoto(fakePhoto({ width: 1000, height: 1400 }))).toMatchObject({
            width: 1000,
            height: 1400,
        });
    });
});

describe("toPhotos", () => {
    it("leaves out a photo with no measured side, which would put NaN into the scatter", () => {
        const kept = fakePhoto({ width: 1000, height: 1400 });

        expect(toPhotos([kept, fakePhoto({ width: 0, height: 1400 })])).toEqual([toPhoto(kept)]);
    });
});
