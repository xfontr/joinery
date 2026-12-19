import { fakeTerm } from "@joinery/content/testing";
import { describe, expect, it } from "vitest";
import { toVolumes } from "./volumen";

describe("toVolumes", () => {
    it("links a term to its volume page, whose slug WordPress spells differently", () => {
        const [volume] = toVolumes([
            fakeTerm({
                resource: "volumen",
                slug: "th-7e-volum-biografies-rellevants-del-nostre-temps",
            }),
        ]);

        expect(volume?.path).toBe("/biografies-rellevants/");
    });

    it("leaves a term with no volume page unlinked rather than pointing at a 404", () => {
        const [volume] = toVolumes([fakeTerm({ resource: "volumen", slug: "proleg" })]);

        expect(volume).not.toHaveProperty("path");
    });

    it("keeps terms of other taxonomies out", () => {
        expect(toVolumes([fakeTerm({ resource: "categories" })])).toEqual([]);
    });
});
