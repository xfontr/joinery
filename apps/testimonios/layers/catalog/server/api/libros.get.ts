import type { Libro } from "#layers/catalog/shared/types/Libro";
import { VOLUME_PAGES } from "#layers/catalog/shared/constants";
import { toLibro, toVolumeLibro } from "#layers/catalog/server/mappers/libro";
import { readAllEntries } from "#layers/catalog/server/services/catalogIndex";

export default defineEventHandler(async (event): Promise<Libro[]> => {
    const [pages, obras] = await Promise.all([
        readAllEntries(event, "pages"),
        readAllEntries(event, "obra"),
    ]);
    const bySlug = new Map(pages.map((page) => [page.slug, page]));
    const volumes = Object.keys(VOLUME_PAGES).flatMap((slug) => {
        const page = bySlug.get(slug);

        return page ? [toVolumeLibro(page, [])] : [];
    });

    // 0051: the 29 `obra` entries titled with a series copy a volume page, which replaces them
    return [...volumes, ...obras.map(toLibro).filter(({ series }) => !series)];
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "List every book: the volumes in VOLUME_PAGES order, then the other titles",
    },
});
