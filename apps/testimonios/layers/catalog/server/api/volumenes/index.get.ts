import { MAX_PER_PAGE } from "@joinery/content";
import type { Volumen } from "#layers/catalog/shared/types/Volumen";
import { toVolumen } from "#layers/catalog/server/mappers/volumen";
import { readAllPages } from "#layers/catalog/server/utils/readAllPages";

export default defineEventHandler(async (event): Promise<Volumen[]> => {
    const content = useContent(event);

    const terms = await readAllPages((page) =>
        content.listTerms("volumen", { page, perPage: MAX_PER_PAGE }),
    );

    return terms.map(toVolumen);
});

defineRouteMeta({
    openAPI: { tags: ["Catalog"], summary: "List every volume an interview can belong to" },
});
