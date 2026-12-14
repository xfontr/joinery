import type { Libro } from "#layers/catalog/server/types/Libro";
import { toLibro } from "#layers/catalog/server/mappers/libro";
import { readAllEntries } from "#layers/catalog/server/services/catalogIndex";

export default defineEventHandler(async (event): Promise<Libro[]> =>
    (await readAllEntries(event, "obra")).map(toLibro),
);

defineRouteMeta({
    openAPI: { tags: ["Catalog"], summary: "List every book published as an obra" },
});
