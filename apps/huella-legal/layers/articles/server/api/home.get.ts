import type { Home } from "#layers/articles/server/mappers/home";
import { toHome } from "#layers/articles/server/mappers/home";
import { getArticleIndex } from "#layers/articles/server/services/articleIndex";
import { withCommentCounts } from "#layers/articles/server/services/commentCounts";

export default defineEventHandler(async (event): Promise<Home> =>
    toHome(await withCommentCounts(event, await getArticleIndex(event))),
);

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "Read the home page's featured articles and subjects",
    },
});
