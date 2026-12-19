import { describe, expect, it, vi } from "vitest";
import { fakeAlbum, fakeGallery, fakePhoto } from "@joinery/content/testing";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { Genre } from "#layers/genres/shared/types/Genre";
import { isGenre, isScattered, scatterItems } from "#layers/genres/shared/utils/scatterItems";
import { scatterStyles } from "#layers/genres/server/utils/scatterLayout";

const route = vi.hoisted(() => ({ genre: "" }));

const GALLERIES = {
    home: fakeGallery({ slug: "home" }),
    work: fakeGallery({ slug: "work", photos: [], albums: [fakeAlbum(), fakeAlbum()] }),
    editorial: fakeGallery({
        slug: "editorial",
        photos: [],
        albums: [fakeAlbum(), fakeAlbum({ photos: [fakePhoto()] }), fakeAlbum()],
    }),
};

const read = vi.fn((slug: keyof typeof GALLERIES) => Promise.resolve(GALLERIES[slug]));

// Server and shared utils reach the handler only as Nitro auto-imports
stubNitro();
vi.stubGlobal("getRouterParam", () => route.genre);
vi.stubGlobal("useContent", () => ({ getGallery: read }));
vi.stubGlobal("isGenre", isGenre);
vi.stubGlobal("isScattered", isScattered);
vi.stubGlobal("scatterItems", scatterItems);
const simulate = vi.fn(scatterStyles);
vi.stubGlobal("scatterStyles", simulate);

const handler = (await import("./[genre].get")).default as unknown as (
    event: unknown,
) => Promise<Genre>;

const get = (genre: string): Promise<Genre> => {
    route.genre = genre;

    return handler({});
};

describe("GET /api/genres/:genre", () => {
    it("answers a name that isn't a genre with a 404 before asking ImageKit for that folder", async () => {
        await expect(get("home")).rejects.toMatchObject({ statusCode: 404 });
        expect(read).not.toHaveBeenCalledWith("home");
    });

    it("sends editorial with one laid-out box per project with a cover, so the browser runs no physics", async () => {
        const genre = await get("editorial");

        expect(genre.scatter?.boxes).toHaveLength(2);
    });

    it("leaves work on the grid, with no scatter to lay out", async () => {
        const genre = await get("work");

        expect(genre.projects).toHaveLength(2);
        expect(genre.scatter).toBeUndefined();
    });

    it("runs the physics once per set of photos, not on every request", async () => {
        GALLERIES.editorial = fakeGallery({
            slug: "editorial",
            photos: [],
            albums: [fakeAlbum(), fakeAlbum(), fakeAlbum()],
        });
        simulate.mockClear();

        await get("editorial");
        await get("editorial");

        expect(simulate).toHaveBeenCalledOnce();
    });
});
