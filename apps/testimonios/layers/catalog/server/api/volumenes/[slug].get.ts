import type { Libro } from "#layers/catalog/shared/types/Libro";
import { isVolumeSlug } from "#layers/catalog/shared/constants";
import { toVolumeLibro } from "#layers/catalog/server/mappers/libro";
import { getVolumeProtagonists } from "#layers/catalog/server/services/catalogIndex";

export default defineEventHandler(async (event): Promise<Libro> => {
    const slug = getRouterParam(event, "slug", { decode: true }) ?? "";

    if (!isVolumeSlug(slug)) throw createError({ statusCode: 404, statusMessage: "Not found" });

    const [page, protagonists] = await Promise.all([
        useContent(event).getEntry("pages", slug),
        getVolumeProtagonists(event, slug),
    ]);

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
