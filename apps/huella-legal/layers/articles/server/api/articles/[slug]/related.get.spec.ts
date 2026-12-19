import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";

const article = (slug: string, category?: string): ArticleSummary => ({
    id: slug,
    slug,
    title: slug,
    authors: [],
    tags: [],
    format: "articulo",
    readingMinutes: 1,
    category: category ? { id: category, slug: category, name: category } : undefined,
});

const index = vi.hoisted(() => ({ articles: [] as ArticleSummary[] }));

stubNitro();
vi.stubGlobal("getRouterParam", () => "la-culpa");

vi.mock("#layers/articles/server/services/articleIndex", () => ({
    getArticleIndex: () => Promise.resolve(index.articles),
}));
vi.mock("#layers/articles/server/services/commentCounts", () => ({
    withCommentCounts: (_event: unknown, summaries: unknown) => Promise.resolve(summaries),
}));

const handler = (await import("./related.get")).default as unknown as (
    event: unknown,
) => Promise<ArticleSummary[]>;

const slugs = async () => (await handler({})).map(({ slug }) => slug);

beforeEach(() => {
    index.articles = [
        article("a", "penal"),
        article("la-culpa", "penal"),
        article("b", "civil"),
        article("c", "penal"),
        article("d", "penal"),
        article("e", "penal"),
    ];
});

describe("GET /api/articles/:slug/related", () => {
    it("relates the three newest listed articles in its subject, never the article itself", async () => {
        expect(await slugs()).toEqual(["a", "c", "d"]);
    });

    it("still fills all three when the article sits among the newest", async () => {
        index.articles = [article("la-culpa", "penal"), ...index.articles.slice(2)];

        expect(await slugs()).toEqual(["c", "d", "e"]);
    });

    it("relates nothing to an article with no subject, rather than the whole archive", async () => {
        index.articles = [article("la-culpa"), article("a", "penal")];

        expect(await slugs()).toEqual([]);
    });

    it("relates nothing to a slug the index doesn't list, such as a hidden post", async () => {
        index.articles = [article("a", "penal")];

        expect(await slugs()).toEqual([]);
    });
});
