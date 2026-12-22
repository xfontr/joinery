import { MAX_SEARCH_LENGTH } from "@joinery/content";
import { fakeAuthor, fakeEntry, fakeTerm } from "@joinery/content/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { ArticleSearch } from "#layers/articles/shared/types/ArticleSearch";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import { toArticleSummary, toCategory } from "#layers/articles/server/mappers/articleSummary";

const nitro = vi.hoisted(() => ({
    getSearchMatches: vi.fn(),
    query: {} as Record<string, unknown>,
    index: [] as ArticleSummary[],
}));

stubNitro();
vi.stubGlobal("getQuery", () => nitro.query);

vi.mock("#layers/articles/server/services/commentCounts", () => ({
    withCommentCounts: (_event: unknown, summaries: unknown) => Promise.resolve(summaries),
}));

vi.mock("#layers/articles/server/services/articleIndex", () => ({
    getArticleIndex: () => Promise.resolve(nitro.index),
}));

vi.mock("#layers/articles/server/services/searchMatches", () => ({
    getSearchMatches: (event: unknown, query: string) => nitro.getSearchMatches(event, query),
}));

const handler = (await import("./search.get")).default as unknown as (
    event: unknown,
) => Promise<ArticleSearch>;

const CIVIL = fakeTerm();

const BY_AUTHOR = toArticleSummary(
    fakeEntry({ terms: [CIVIL], authors: [fakeAuthor({ name: "Ana Ruiz" })] }),
);

const BY_BODY = toArticleSummary(fakeEntry({ terms: [CIVIL] }));

const others = (count: number) =>
    Array.from({ length: count }, () => toArticleSummary(fakeEntry({ terms: [CIVIL] })));

beforeEach(() => {
    vi.clearAllMocks();
    nitro.query = { query: "ruiz" };
    nitro.index = [BY_AUTHOR, BY_BODY, ...others(3)];
    nitro.getSearchMatches.mockResolvedValue(new Set());
});

describe("GET /api/search", () => {
    it("finds a post by its author, which the CMS's own search never reads", async () => {
        const search = await handler({});

        expect(search).toMatchObject({ query: "ruiz", items: [BY_AUTHOR], total: 1 });
    });

    it("finds a post the CMS matched on its body, beside the index's own matches", async () => {
        nitro.getSearchMatches.mockResolvedValue(new Set([BY_BODY.id]));

        const search = await handler({});

        expect(search.items).toEqual([BY_AUTHOR, BY_BODY]);
    });

    it("counts only listed posts, so a hidden post the CMS matched never inflates the total", async () => {
        nitro.query = { query: "culpa" };
        nitro.getSearchMatches.mockResolvedValue(new Set(["oculto", BY_BODY.id]));

        const search = await handler({});

        expect(search).toMatchObject({ total: 1, totalPages: 1 });
    });

    it("pages twenty at a time with an exact page count", async () => {
        const many = others(25);
        nitro.index = many;
        nitro.query = { query: "  culpa  ", page: "2" };
        nitro.getSearchMatches.mockResolvedValue(new Set(many.map(({ id }) => id)));

        const search = await handler({});

        expect(nitro.getSearchMatches).toHaveBeenCalledWith({}, "culpa");
        expect(search).toMatchObject({ page: 2, total: 25, totalPages: 2 });
        expect(search.items).toEqual(many.slice(20));
    });

    it("suggests subjects only when nothing matched", async () => {
        expect((await handler({})).subjects).toEqual([]);

        nitro.query = { query: "nada" };

        expect((await handler({})).subjects).toEqual([toCategory(CIVIL)]);
    });

    it.each([
        [{}],
        [{ query: "   " }],
        [{ query: ["culpa", "dolo"] }],
        [{ query: "a".repeat(MAX_SEARCH_LENGTH + 1) }],
        [{ query: "culpa", page: "0" }],
        [{ query: "culpa", page: "dos" }],
    ])("answers %j with a 404 without asking the CMS", async (query) => {
        nitro.query = query;

        await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
        expect(nitro.getSearchMatches).not.toHaveBeenCalled();
    });

    it.each([
        ["one match", "ruiz"],
        ["no match", "nada"],
    ])("answers a page past the end of a search with %s with a 404", async (_case, query) => {
        nitro.query = { query, page: "2" };

        await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
    });

    it("lets a CMS failure through, so an outage is never reported as no results", async () => {
        const outage = Object.assign(new Error("upstream"), { statusCode: 502 });
        nitro.getSearchMatches.mockRejectedValue(outage);

        await expect(handler({})).rejects.toBe(outage);
    });
});
