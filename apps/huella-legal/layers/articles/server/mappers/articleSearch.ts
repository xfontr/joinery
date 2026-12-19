import type { Page } from "@joinery/content";
import type { ArticleSearch } from "#layers/articles/shared/types/ArticleSearch";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import type { Category } from "#layers/articles/shared/types/Category";
import { toFacets } from "./facet";

const SUGGESTED_SUBJECTS = 4;

export const toSuggestedSubjects = (index: ArticleSummary[]): Category[] =>
    toFacets(index.flatMap(({ category }) => category ?? []))
        .sort((a, b) => b.count - a.count)
        .slice(0, SUGGESTED_SUBJECTS)
        .map(({ value }) => value);

/** Suggests subjects from the index only when nothing matched. */
export const toArticleSearch = (
    query: string,
    page: Page<ArticleSummary>,
    index: ArticleSummary[],
): ArticleSearch => ({
    items: page.items,
    page: page.page,
    perPage: page.perPage,
    total: page.total,
    totalPages: page.totalPages,
    query,
    subjects: page.total ? [] : toSuggestedSubjects(index),
});
