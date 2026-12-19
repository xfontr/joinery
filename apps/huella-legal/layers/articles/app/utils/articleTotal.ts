/** How many articles there are, from the formats alone: each article has exactly one. */
export const articleTotal = (formats: Facet<ArticleSummary["format"]>[] = []): number =>
    formats.reduce((total, { count }) => total + count, 0);
