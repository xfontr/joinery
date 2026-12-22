import type { Pagina } from "#layers/catalog/server/mappers/pagina";
import { toPagina } from "#layers/catalog/server/mappers/pagina";

export default defineEventHandler(async (event): Promise<Pagina> => {
    const slug = getRouterParam(event, "slug", { decode: true }) ?? "";

    return toPagina(await useContent(event).getEntry("pages", slug));
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "Read one WordPress page",
        responses: {
            200: { description: "OK" },
            404: { description: "WordPress has no page under that slug" },
        },
    },
});
