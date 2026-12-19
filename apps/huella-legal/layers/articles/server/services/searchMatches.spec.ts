import { beforeEach, describe, expect, it, vi } from "vitest";

const nitro = vi.hoisted(() => ({
    posts: vi.fn(),
    captureError: vi.fn(),
    cache: {} as { getKey?: (event: unknown, query: string) => string },
}));

vi.stubGlobal("defineCachedFunction", (fn: unknown, options: typeof nitro.cache) => {
    nitro.cache = options;

    return fn;
});
vi.stubGlobal("useRuntimeConfig", () => ({ articles: { cache: {} } }));
vi.stubGlobal("useNitroApp", () => ({ captureError: nitro.captureError }));

vi.mock("#layers/articles/server/adapters/wordpress", () => ({ listPostsMatching: nitro.posts }));

const { getSearchMatches } = await import("./searchMatches");

const EVENT = {} as never;

beforeEach(() => {
    vi.clearAllMocks();
    nitro.posts.mockResolvedValue(["1", "2"]);
});

describe("getSearchMatches", () => {
    it("never asks WordPress when there is nothing to search for", async () => {
        await expect(getSearchMatches(EVENT, "")).resolves.toEqual(new Set());
        expect(nitro.posts).not.toHaveBeenCalled();
    });

    it("reads one entry for queries WordPress can't tell apart", async () => {
        await getSearchMatches(EVENT, "Prisión   Provisional");

        expect(nitro.posts).toHaveBeenCalledWith(EVENT, "prisión provisional");
    });

    it("keys a query so that no character storage treats as a separator can merge two", () => {
        expect(nitro.cache.getKey?.(EVENT, "a/b?c")).toBe("a%2Fb%3Fc");
    });

    it("matches nothing when WordPress is down, so the index still answers, and reports it", async () => {
        const cause = Object.assign(new Error("http"), { statusCode: 502 });
        nitro.posts.mockRejectedValue(cause);

        await expect(getSearchMatches(EVENT, "culpa")).resolves.toEqual(new Set());
        expect(nitro.captureError).toHaveBeenCalledWith(cause, {
            event: EVENT,
            tags: ["request"],
        });
    });
});
