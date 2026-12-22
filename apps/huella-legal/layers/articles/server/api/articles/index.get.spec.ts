import { MAX_SEARCH_LENGTH } from "@joinery/content";
import { fakeAuthor, fakeEntry, fakeTerm } from "@joinery/content/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { ArticleListing } from "#layers/articles/shared/types/ArticleListing";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import { toArticleSummary } from "#layers/articles/server/mappers/articleSummary";

const nitro = vi.hoisted(() => ({
    getTerm: vi.fn(),
    getSearchMatches: vi.fn(),
    query: {} as Record<string, unknown>,
    index: [] as ArticleSummary[],
}));

stubNitro();
vi.stubGlobal("getQuery", () => nitro.query);
vi.stubGlobal("useContent", () => ({ getTerm: nitro.getTerm }));
vi.stubGlobal("useRuntimeConfig", () => ({ articles: { hiddenTerms: ["oculta"] } }));

vi.mock("#layers/articles/server/services/commentCounts", () => ({
    withCommentCounts: (_event: unknown, summaries: unknown) => Promise.resolve(summaries),
}));

vi.mock("#layers/articles/server/services/articleIndex", () => ({
    getArticleIndex: () => Promise.resolve(nitro.index),
}));

vi.mock("#layers/articles/server/services/searchMatches", () => ({
    getSearchMatches: nitro.getSearchMatches,
}));

const handler = (await import("./index.get")).default as unknown as (
    event: unknown,
) => Promise<ArticleListing>;

const CIVIL = fakeTerm({ slug: "derecho-civil", name: "Derecho & civil" });
const AUTHOR = fakeAuthor({ slug: "ana-ruiz" });

const OLDEST = fakeEntry({
    publishedAt: "2023-01-01T00:00:00Z",
    authors: [AUTHOR],
    terms: [CIVIL],
});

beforeEach(() => {
    vi.clearAllMocks();
    nitro.query = {};
    nitro.getSearchMatches.mockResolvedValue(new Set());
    nitro.index = [
        ...Array.from({ length: 21 }, () => toArticleSummary(fakeEntry())),
        toArticleSummary(OLDEST),
    ];
});

describe("GET /api/articles", () => {
    it.each([[{ tag: "oculta" }], [{ category: "oculta" }]])(
        "answers %o with a 404 without asking the CMS, since that term is hidden",
        async (query) => {
            nitro.query = query;

            await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
            expect(nitro.getTerm).not.toHaveBeenCalled();
        },
    );

    it("answers the first page newest first when asked for nothing", async () => {
        const listing = await handler({});

        expect(listing).toMatchObject({ page: 1, total: 22, totalPages: 2 });
        expect(listing.items[0]).toBe(nitro.index[0]);
    });

    it.each([
        [{ page: "0" }],
        [{ page: "2.5" }],
        [{ page: "dos" }],
        [{ page: "3" }],
        [{ sort: "popular" }],
        [{ format: "podcast" }],
        [{ sort: ["newest", "oldest"] }],
        [{ query: "a".repeat(MAX_SEARCH_LENGTH + 1) }],
        [{ query: ["culpa", "dolo"] }],
    ])("answers %j with a 404 instead of quietly answering another listing", async (query) => {
        nitro.query = query;

        await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
    });

    it("finds a post the CMS matched on its body, so the archive searches what the site search does", async () => {
        nitro.query = { query: "responsabilidad extracontractual" };
        nitro.getSearchMatches.mockResolvedValue(new Set([OLDEST.id]));

        const listing = await handler({});

        expect(nitro.getSearchMatches).toHaveBeenCalledWith({}, "responsabilidad extracontractual");
        expect(listing.items.map(({ id }) => id)).toEqual([OLDEST.id]);
    });

    it("answers a query of only spaces with the whole archive, so an empty submit is no 404", async () => {
        nitro.query = { query: "   " };

        await expect(handler({})).resolves.toMatchObject({ total: 22 });
    });

    it("keeps the status message printable ASCII and puts what was wrong in the message", async () => {
        nitro.query = { page: "0", sort: "más" };

        const error = (await handler({}).catch((caught: unknown) => caught)) as {
            statusMessage: string;
            message: string;
        };

        expect(error.statusMessage).toMatch(/^[\t\x20-\x7E]*$/);
        expect(error.message).toContain("page");
    });

    it("reads a subject's own term, so the page has its description", async () => {
        nitro.query = { category: "derecho-civil" };
        nitro.getTerm.mockResolvedValue({ ...CIVIL, description: "Contratos" });

        const listing = await handler({});

        expect(nitro.getTerm).toHaveBeenCalledWith("categories", "derecho-civil");
        expect(listing.scope).toEqual({
            kind: "category",
            term: {
                id: CIVIL.id,
                slug: "derecho-civil",
                name: "Derecho & civil",
                description: "Contratos",
            },
        });
        expect(listing.items.map(({ id }) => id)).toEqual([OLDEST.id]);
    });

    it("resolves an author by slug from the index, with the date of their first post", async () => {
        nitro.query = { author: "ana-ruiz" };

        const listing = await handler({});

        expect(listing.scope).toMatchObject({
            kind: "author",
            author: { slug: "ana-ruiz" },
            since: OLDEST.publishedAt,
        });
        expect(listing.total).toBe(1);
    });

    it("answers 404 for a slug no post is by", async () => {
        nitro.query = { author: "nadie" };

        await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
    });
});
