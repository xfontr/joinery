import type { Libro } from "#layers/catalog/shared/types/Libro";
import { TESTIMONIO_KINDS, VOLUME_PAGES } from "#layers/catalog/shared/constants";
import { toVolumeLibro } from "#layers/catalog/server/mappers/libro";
import { byName, getTestimonioIndex } from "#layers/catalog/server/services/catalogIndex";

const isVolumePage = (slug: string): slug is keyof typeof VOLUME_PAGES =>
    Object.hasOwn(VOLUME_PAGES, slug);

export default defineEventHandler(async (event): Promise<Libro> => {
    const slug = getRouterParam(event, "slug", { decode: true }) ?? "";

    if (!isVolumePage(slug)) throw createError({ statusCode: 404, statusMessage: "Not found" });

    const terms = new Set<string>(VOLUME_PAGES[slug]);
    const [page, indexes] = await Promise.all([
        useContent(event).getEntry("pages", slug),
        Promise.all(TESTIMONIO_KINDS.map((kind) => getTestimonioIndex(event, kind))),
    ]);
    const protagonists = indexes
        .flat()
        .filter(({ volumes }) => volumes.some((volume) => terms.has(volume.slug)))
        .sort(byName);

    return toVolumeLibro(page, protagonists);
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "Read one volume's page with its interviews and prologues",
        responses: {
            200: { description: "OK" },
            404: { description: "No volume page under that slug" },
        },
    },
});
