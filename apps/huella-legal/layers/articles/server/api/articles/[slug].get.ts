import { JOURNAL } from "#layers/articles/shared/constants";
import type { Article } from "#layers/articles/shared/types/Article";
import { toArticle } from "#layers/articles/server/mappers/article";
import { isHiddenTerm } from "#layers/articles/server/services/hiddenTerms";
import { readOrigins } from "#layers/articles/server/services/origins";
import { getRoutePost } from "#layers/articles/server/services/routePost";

export default defineEventHandler(async (event): Promise<Article> => {
    const article = toArticle(await getRoutePost(event), {
        ...readOrigins(event),
        journal: JOURNAL,
    });

    return {
        ...article,
        category:
            article.category && !isHiddenTerm(article.category) ? article.category : undefined,
        tags: article.tags.filter((tag) => !isHiddenTerm(tag)),
    };
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "Read one article with its table of contents and citations",
        responses: {
            200: { description: "OK" },
            404: { description: "No article has this slug" },
        },
    },
});
