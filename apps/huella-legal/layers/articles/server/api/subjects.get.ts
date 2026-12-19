import type { SubjectIndex } from "#layers/articles/shared/types/SubjectIndex";
import { toSubjectIndex } from "#layers/articles/server/mappers/subjectIndex";
import { getArticleIndex } from "#layers/articles/server/services/articleIndex";
import { getCategories } from "#layers/articles/server/services/categories";

export default defineEventHandler(async (event): Promise<SubjectIndex> => {
    const [index, categories] = await Promise.all([getArticleIndex(event), getCategories(event)]);

    return toSubjectIndex(index, categories);
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "List every subject with its description and article count",
    },
});
