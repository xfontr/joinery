import { describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { Genre } from "../../../shared/types/Genre";
import { isScattered, scatterItems } from "../../../shared/utils/scatterItems";
import { scatterStyles } from "../../utils/scatterLayout";

const route = vi.hoisted(() => ({ genre: "" }));

// Server and shared utils reach the handler only as Nitro auto-imports
stubNitro();
vi.stubGlobal("getRouterParam", () => route.genre);
vi.stubGlobal("isScattered", isScattered);
vi.stubGlobal("scatterItems", scatterItems);
vi.stubGlobal("scatterStyles", scatterStyles);

const handler = (await import("./[genre].get")).default as unknown as (event: unknown) => Genre;

const get = (genre: string): Genre => {
    route.genre = genre;

    return handler({});
};

describe("GET /api/genres/:genre", () => {
    it("answers a genre that doesn't exist with a 404", () => {
        expect(() => get("blog")).toThrow(expect.objectContaining({ statusCode: 404 }));
    });

    it("sends editorial with one laid-out box per project cover, so the browser runs no physics", () => {
        const genre = get("editorial");

        expect(genre.scatter?.boxes).toHaveLength(scatterItems(genre).length);
        expect(genre.scatter?.boxes.length).toBeGreaterThan(0);
    });

    it("leaves work on the grid, with no scatter to lay out", () => {
        expect(get("work").scatter).toBeUndefined();
    });
});
