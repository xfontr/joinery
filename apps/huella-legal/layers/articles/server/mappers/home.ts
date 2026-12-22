import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import { toFormats, toSubjects } from "./articleListing";
import type { Category } from "#layers/articles/shared/types/Category";
import type { Facet } from "#layers/articles/shared/types/Facet";

export interface Home {
    lead?: ArticleSummary;
    latest: ArticleSummary[];
    recent: ArticleSummary[];
    theses: ArticleSummary[];
    subjects: Facet<Category>[];
    formats: Facet<ArticleSummary["format"]>[];
}

const LATEST = 5;
const RECENT = 3;
const THESES = 3;

// The index arrives newest first from getArticleIndex
export const toHome = (index: ArticleSummary[]): Home => {
    const [lead, ...rest] = index;

    return {
        lead,
        latest: rest.slice(0, LATEST),
        recent: rest.slice(LATEST, LATEST + RECENT),
        theses: index.filter(({ format }) => format === "tfg-tfm").slice(0, THESES),
        subjects: toSubjects(index),
        formats: toFormats(index).filter(({ count }) => count > 0),
    };
};
