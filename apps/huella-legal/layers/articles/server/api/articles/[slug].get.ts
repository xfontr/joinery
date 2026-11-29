import { JOURNAL } from "#layers/articles/shared/constants";
import type { Article } from "#layers/articles/shared/types/Article";
import { toArticle } from "#layers/articles/server/mappers/article";
import { isHiddenTerm } from "#layers/articles/server/services/hiddenTerms";

export default defineEventHandler(async (event): Promise<Article> => {
    const {
        content: { vendor },
        public: { site },
    } = useRuntimeConfig(event);

    const entry = await useContent(event).getEntry(
        "posts",
        getRouterParam(event, "slug", { decode: true }) ?? "",
    );

    const article = toArticle(entry, {
        siteUrl: site.url,
        wordpressUrl: vendor.baseURL,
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
