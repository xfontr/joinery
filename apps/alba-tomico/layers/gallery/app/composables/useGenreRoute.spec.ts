import { serveEndpoint, withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { describe, expect, it } from "vitest";
import type { Genre } from "#layers/genres/shared/types/Genre";

const EDITORIAL = { name: "editorial", photos: [], projects: [] } satisfies Genre;

describe("useGenreRoute", () => {
    // Answered, so only the guard can turn the path down
    it("answers a path naming no genre with a 404, without asking for it", async () => {
        serveEndpoint("/api/genres/nonsense", () => EDITORIAL);

        const failure = withSetup(() => useGenreRoute(), { route: "/nonsense" });

        await expect(failure).rejects.toMatchObject({ statusCode: 404 });
    });

    it("reads the genre the path names", async () => {
        serveEndpoint("/api/genres/editorial", () => EDITORIAL);

        const { value } = await withSetup(() => useGenreRoute(), { route: "/editorial" });

        expect(value.name).toBe("editorial");
        expect(value.genre.value).toEqual(EDITORIAL);
    });
});
