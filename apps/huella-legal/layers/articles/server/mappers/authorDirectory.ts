import { JOURNAL_LOCALE } from "~~/i18n/dateFormats";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import type { Author } from "#layers/articles/shared/types/Author";
import type { Facet } from "#layers/articles/shared/types/Facet";
import { toFacets } from "./facet";

export const toAuthorDirectory = (index: ArticleSummary[]): Facet<Author>[] =>
    toFacets(index.flatMap(({ authors }) => authors)).sort(
        (a, b) => b.count - a.count || a.value.name.localeCompare(b.value.name, JOURNAL_LOCALE),
    );
