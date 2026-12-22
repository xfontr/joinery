import type { Libro } from "#layers/catalog/shared/types/Libro";
import { getObraLibros } from "#layers/catalog/server/services/catalogIndex";

export default defineEventHandler((event): Promise<Libro[]> => getObraLibros(event));

defineRouteMeta({
    openAPI: { tags: ["Catalog"], summary: "List every book published as an obra" },
});
