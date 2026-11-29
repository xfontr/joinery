import { MAX_SEARCH_LENGTH } from "@joinery/content";
import type { H3Event } from "h3";
import * as v from "valibot";
import type { ArticleSearch } from "#layers/articles/shared/types/ArticleSearch";
import {
    toArticleSearch,
    toSuggestedSubjects,
} from "#layers/articles/server/mappers/articleSearch";
import { getArticleIndex } from "#layers/articles/server/services/articleIndex";
import { withCommentCounts } from "#layers/articles/server/services/commentCounts";
import { isListed } from "#layers/articles/server/services/hiddenTerms";

const PER_PAGE = 20;

const searchQuerySchema = v.object({
    query: v.pipe(v.string(), v.trim(), v.nonEmpty(), v.maxLength(MAX_SEARCH_LENGTH)),
    page: v.optional(v.pipe(v.string(), v.toNumber(), v.integer(), v.minValue(1)), "1"),
});

const notFound = (message: string) =>
    createError({ statusCode: 404, statusMessage: "Search not found", message });

const parseSearchQuery = (event: H3Event) => {
    const result = v.safeParse(searchQuerySchema, getQuery(event));

    if (!result.success) throw notFound(v.summarize(result.issues));

    return result.output;
};

export default defineEventHandler(async (event): Promise<ArticleSearch> => {
    const { query, page } = parseSearchQuery(event);

    const results = await useContent(event).listEntries("posts", {
        search: query,
        page,
        perPage: PER_PAGE,
    });

    const found = toArticleSearch(query, results);
    const listed = found.items.filter(isListed);
    const search = {
        ...found,
        items: await withCommentCounts(event, listed),
        // Only this page's hidden matches are known, so a later page can still overcount
        total: found.total - (found.items.length - listed.length),
    };

    // WP only refuses a page past the end when something matched
    if (page > search.totalPages) throw notFound(`"page" is past the end for "${query}"`);

    if (search.total) return search;

    return { ...search, subjects: toSuggestedSubjects(await getArticleIndex(event)) };
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "Search articles, suggesting subjects when nothing matches",
        parameters: [
            {
                name: "query",
                in: "query",
                required: true,
                // `MAX_SEARCH_LENGTH` from `@joinery/content`, since route meta only takes literals
                description: "1 to 100 characters, trimmed",
                schema: { type: "string" },
            },
            { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
        ],
        responses: {
            200: { description: "Twenty results per page" },
            404: { description: "The query is invalid or the page is past the end" },
        },
    },
});
