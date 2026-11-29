import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import { toArticleSummary } from "#layers/articles/server/mappers/articleSummary";
import { withCommentCounts } from "#layers/articles/server/services/commentCounts";
import { isListed } from "#layers/articles/server/services/hiddenTerms";

const RELATED = 3;

export default defineEventHandler(async (event): Promise<ArticleSummary[]> => {
    const content = useContent(event);
    const entry = await content.getEntry(
        "posts",
        getRouterParam(event, "slug", { decode: true }) ?? "",
    );
    const category = entry.terms.find(({ resource }) => resource === "categories");

    if (!category) return [];

    const { items } = await content.listEntries("posts", {
        term: { resource: "categories", id: category.id },
        perPage: RELATED + 1,
    });

    return withCommentCounts(
        event,
        items
            .filter(({ id }) => id !== entry.id)
            .map(toArticleSummary)
            .filter(isListed)
            .slice(0, RELATED),
    );
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "List the three newest other articles in an article's subject",
        responses: {
            200: { description: "OK, empty when the article has no subject" },
            404: { description: "No article has this slug" },
        },
    },
});
