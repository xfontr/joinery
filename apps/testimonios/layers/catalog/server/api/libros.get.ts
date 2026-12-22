import type { Libro } from "#layers/catalog/shared/types/Libro";
import { getObraLibros, getVolumeLibros } from "#layers/catalog/server/services/catalogIndex";

export default defineEventHandler(async (event): Promise<Libro[]> => {
    const [volumes, obras] = await Promise.all([getVolumeLibros(event), getObraLibros(event)]);

    // 0051: the 29 `obra` entries titled with a series copy a volume page, which replaces them
    return [...volumes, ...obras.filter(({ series }) => !series)];
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "List every book: the volumes in VOLUMES order, then the other titles",
    },
});
