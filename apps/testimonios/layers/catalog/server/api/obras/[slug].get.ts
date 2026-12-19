import type { Libro } from "#layers/catalog/server/types/Libro";
import { toLibro } from "#layers/catalog/server/mappers/libro";

export default defineEventHandler(async (event): Promise<Libro> => {
    const slug = getRouterParam(event, "slug", { decode: true }) ?? "";

    return toLibro(await useContent(event).getEntry("obra", slug));
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "Read one book published as an obra",
        responses: {
            200: { description: "OK" },
            404: { description: "WordPress has no obra under that slug" },
        },
    },
});
