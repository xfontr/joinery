import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { describe, expect, it } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";

const photo = (width: number, height: number) =>
    ({ src: "/frame.jpg", alt: "", width, height, featured: false }) satisfies Photo;

const runway = async (photos: Photo[]) => {
    const { value } = await withSetup(() => useFilmstrip(ref(null), ref(null), () => photos));

    return value.runwayStyle.value["--runway"];
};

describe("useFilmstrip", () => {
    it("runs the strip as long as its frames laid end to end at screen height, gaps between", async () => {
        const length = await runway([photo(2000, 1000), photo(500, 1000), photo(1000, 1000)]);

        expect(length).toContain("3.5 * 100vh");
        expect(length).toContain("2 * var(--spacing-s)");
    });

    it("counts no gap for an empty strip, so its runway never comes out negative", async () => {
        expect(await runway([])).toContain("0 * var(--spacing-s)");
    });
});
