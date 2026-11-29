import { describe, expect, it } from "vitest";
import type { Photo } from "#shared/types/Photo";
import type { View } from "#shared/types/View";
import { scatterItems } from "./scatterItems";

const photo = (src: string, featured = false) =>
    ({ src, alt: src, width: 1000, height: 1400, featured }) satisfies Photo;

describe("scatterItems", () => {
    it("links each project's cover to its page, skipping one with no cover", () => {
        const view = {
            name: "editorial",
            photos: [],
            projects: [
                { slug: "salt", title: "Salt", photos: [photo("a"), photo("salt", true)] },
                { slug: "bare", title: "Bare", photos: [photo("b")] },
            ],
        } satisfies View;

        expect(scatterItems(view)).toEqual([
            { photo: photo("salt", true), to: "/editorial/salt", title: "Salt" },
        ]);
    });

    it("scatters a view's own photos, unlinked, when it has no projects", () => {
        const view = {
            name: "still-life",
            photos: [photo("a"), photo("b")],
            projects: [],
        } satisfies View;

        expect(scatterItems(view)).toEqual([{ photo: photo("a") }, { photo: photo("b") }]);
    });
});
