import { fakeEntry, fakeTerm } from "@joinery/content/testing";
import { describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import type { Category } from "#layers/articles/shared/types/Category";
import type { SubjectIndex } from "#layers/articles/shared/types/SubjectIndex";
import { toArticleSummary, toCategory } from "#layers/articles/server/mappers/articleSummary";

const nitro = vi.hoisted(() => ({
    index: [] as ArticleSummary[],
    categories: [] as Category[],
}));

stubNitro();

vi.mock("#layers/articles/server/services/articleIndex", () => ({
    getArticleIndex: () => Promise.resolve(nitro.index),
}));
vi.mock("#layers/articles/server/services/categories", () => ({
    getCategories: () => Promise.resolve(nitro.categories),
}));

const handler = (await import("./subjects.get")).default as unknown as (
    event: unknown,
) => Promise<SubjectIndex>;

const CIVIL = fakeTerm({ name: "Derecho civil", description: "Personas y contratos." });

describe("GET /api/subjects", () => {
    it("answers each subject with the description its category carries and its post count", async () => {
        nitro.index = [toArticleSummary(fakeEntry({ terms: [CIVIL] }))];
        nitro.categories = [toCategory(CIVIL)];

        const { subjects } = await handler({});

        expect(subjects).toEqual([{ value: toCategory(CIVIL), count: 1 }]);
    });
});
