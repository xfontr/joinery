import { fakeEntry, fakeTerm } from "@joinery/content/testing";
import { describe, expect, it } from "vitest";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import { toArticleSearch, toSuggestedSubjects } from "./articleSearch";
import { toArticleSummary, toCategory } from "./articleSummary";

const CIVIL = fakeTerm({ name: "Derecho & civil" });
const PENAL = fakeTerm();
const LABOUR = fakeTerm();

const summaries = (count: number, term: typeof CIVIL) =>
    Array.from({ length: count }, () => toArticleSummary(fakeEntry({ terms: [term] })));

describe("toArticleSearch", () => {
    const page = (items: ArticleSummary[]) => ({
        items,
        page: 1,
        perPage: 20,
        total: items.length,
        totalPages: 1,
    });

    it("suggests no subject while something matched, so the results stand alone", () => {
        const found = summaries(1, CIVIL);

        expect(toArticleSearch("culpa", page(found), found)).toMatchObject({
            query: "culpa",
            items: found,
            subjects: [],
        });
    });

    it("suggests subjects from the index when nothing matched", () => {
        expect(toArticleSearch("nada", page([]), summaries(1, PENAL)).subjects).toEqual([
            toCategory(PENAL),
        ]);
    });
});

describe("toSuggestedSubjects", () => {
    it("suggests the four subjects with the most publications, most first", () => {
        const extra = [fakeTerm(), fakeTerm()];

        const index = [
            ...summaries(1, PENAL),
            ...summaries(3, CIVIL),
            ...summaries(2, LABOUR),
            ...extra.flatMap((term) => summaries(1, term)),
        ];

        const subjects = toSuggestedSubjects(index);

        expect(subjects).toHaveLength(4);
        expect(subjects.slice(0, 2)).toEqual([toCategory(CIVIL), toCategory(LABOUR)]);
    });

    it("leaves out articles with no subject instead of suggesting an empty one", () => {
        expect(toSuggestedSubjects([toArticleSummary(fakeEntry({ terms: [] }))])).toEqual([]);
    });
});
