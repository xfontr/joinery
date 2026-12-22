import { fakeEntry } from "@joinery/content/testing";
import { describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import type { Home } from "#layers/articles/server/mappers/home";
import { toArticleSummary } from "#layers/articles/server/mappers/articleSummary";

const nitro = vi.hoisted(() => ({ index: [] as ArticleSummary[] }));

stubNitro();

vi.mock("#layers/articles/server/services/articleIndex", () => ({
    getArticleIndex: () => Promise.resolve(nitro.index),
}));

vi.mock("#layers/articles/server/services/commentCounts", () => ({
    withCommentCounts: (_event: unknown, summaries: ArticleSummary[]) =>
        Promise.resolve(summaries.map((summary) => ({ ...summary, commentCount: 2 }))),
}));

const handler = (await import("./home.get")).default as unknown as (
    event: unknown,
) => Promise<Home>;

describe("GET /api/home", () => {
    it("leads with the newest post of the cached index", async () => {
        nitro.index = [fakeEntry(), fakeEntry()].map(toArticleSummary);

        const { lead, latest } = await handler({});

        expect(lead?.id).toBe(nitro.index[0]?.id);
        expect(latest.map(({ id }) => id)).toEqual([nitro.index[1]?.id]);
    });

    it("puts each card's comment count on the index before choosing from it", async () => {
        nitro.index = [fakeEntry(), fakeEntry()].map(toArticleSummary);

        const { lead, latest } = await handler({});

        expect([lead, ...latest].map((summary) => summary?.commentCount)).toEqual([2, 2]);
    });
});
