import { describe, expect, it } from "vitest";
import { fakePhoto } from "@joinery/content/testing";
import { toPhoto } from "./photo";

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
