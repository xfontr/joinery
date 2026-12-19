import type { Author } from "#layers/articles/shared/types/Author";
import type { Facet } from "#layers/articles/shared/types/Facet";
import { toAuthorDirectory } from "#layers/articles/server/mappers/authorDirectory";
import { getArticleIndex } from "#layers/articles/server/services/articleIndex";

export default defineEventHandler(async (event): Promise<Facet<Author>[]> =>
    toAuthorDirectory(await getArticleIndex(event)),
);

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "List every author with the number of articles they wrote",
    },
});
