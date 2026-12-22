import type { Libro } from "#layers/catalog/shared/types/Libro";
import { toLibro } from "#layers/catalog/server/mappers/libro";
import { getVolumeLibros, readAllEntries } from "#layers/catalog/server/services/catalogIndex";

export default defineEventHandler(async (event): Promise<Libro[]> => {
    const [volumes, obras] = await Promise.all([
        getVolumeLibros(event),
        readAllEntries(event, "obra"),
    ]);

    // 0051: the 29 `obra` entries titled with a series copy a volume page, which replaces them
    return [...volumes, ...obras.map(toLibro).filter(({ series }) => !series)];
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "List every book: the volumes in VOLUME_PAGES order, then the other titles",
    },
});
