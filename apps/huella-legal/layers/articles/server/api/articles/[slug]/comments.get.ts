import type { ArticleComments } from "#layers/articles/shared/types/ArticleComments";
import { isOpenForComments, listComments } from "#layers/articles/server/adapters/wordpress";
import { toArticleComments } from "#layers/articles/server/mappers/articleComments";

export default defineEventHandler(async (event): Promise<ArticleComments> => {
    const entry = await useContent(event).getEntry(
        "posts",
        getRouterParam(event, "slug", { decode: true }) ?? "",
    );
    const [open, comments] = await Promise.all([
        isOpenForComments(event, entry.id),
        listComments(event, entry.id),
    ]);

    return toArticleComments(open, comments);
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "List an article's approved comments as threads, and whether it takes new ones",
        responses: {
            200: { description: "OK, with no threads when nothing is approved yet" },
            404: { description: "No article has this slug" },
            502: { description: "WordPress is unavailable" },
        },
    },
});
