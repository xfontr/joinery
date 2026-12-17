import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import { getArticleIndex } from "#layers/articles/server/services/articleIndex";
import { withCommentCounts } from "#layers/articles/server/services/commentCounts";
import { routeSlug } from "#layers/articles/server/services/routePost";

const RELATED = 3;

export default defineEventHandler(async (event): Promise<ArticleSummary[]> => {
    const slug = routeSlug(event);
    const index = await getArticleIndex(event);
    const category = index.find((article) => article.slug === slug)?.category;

    if (!category) return [];

    return withCommentCounts(
        event,
        index
            .filter((article) => article.slug !== slug && article.category?.id === category.id)
            .slice(0, RELATED),
    );
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "List the three newest other listed articles in an article's subject",
        responses: {
            200: { description: "OK, empty when the article isn't listed or has no subject" },
        },
    },
});
