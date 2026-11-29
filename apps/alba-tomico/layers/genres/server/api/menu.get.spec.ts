import { describe, expect, it, vi } from "vitest";
import { fakeAlbum, fakeGallery, fakePhoto } from "@joinery/content/testing";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";
import { scatterItems } from "#layers/genres/shared/utils/scatterItems";

const COVER = fakePhoto({ featured: true, url: "https://ik.imagekit.io/alba/work/cover.jpg" });
const HOME = fakePhoto({ url: "https://ik.imagekit.io/alba/home/01.jpg" });
const TRAVEL = fakePhoto({ url: "https://ik.imagekit.io/alba/travel/01.jpg" });

const GALLERIES = {
    home: fakeGallery({ photos: [HOME] }),
    work: fakeGallery({
        photos: [],
        albums: [fakeAlbum({ photos: [fakePhoto(), COVER, fakePhoto()] })],
    }),
    editorial: fakeGallery({ photos: [], albums: [] }),
    travel: fakeGallery({ photos: [TRAVEL] }),
    "still-life": fakeGallery({ photos: [] }),
};

// Shared utils reach the handler only as Nitro auto-imports
stubNitro();
vi.stubGlobal("useContent", () => ({
    getGallery: (slug: keyof typeof GALLERIES) => Promise.resolve(GALLERIES[slug]),
}));
vi.stubGlobal("scatterItems", scatterItems);

const handler = (await import("./menu.get")).default as unknown as (
    event: unknown,
) => Promise<MenuPhotos>;

describe("GET /api/menu", () => {
    it("carries each project's cover for a genre with projects, never the rest of its photos", async () => {
        expect((await handler({})).work.map(({ src }) => src)).toEqual([COVER.url]);
    });

    it("carries every photo of a genre with no projects", async () => {
        expect((await handler({})).travel.map(({ src }) => src)).toEqual([TRAVEL.url]);
    });

    it("carries the landing's photos for the home item", async () => {
        expect((await handler({})).home.map(({ src }) => src)).toEqual([HOME.url]);
    });
});
