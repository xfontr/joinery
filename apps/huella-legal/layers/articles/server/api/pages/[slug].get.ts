import type { Page } from "#layers/articles/shared/types/Page";
import { toPage } from "#layers/articles/server/mappers/page";
import { readOrigins } from "#layers/articles/server/services/origins";
import { routeSlug } from "#layers/articles/server/services/routePost";

export default defineEventHandler(async (event): Promise<Page> => {
    const slug = routeSlug(event).toLowerCase();

    if (!useRuntimeConfig(event).public.pageSlugs.includes(slug))
        throw createError({ statusCode: 404, statusMessage: "Page not found" });

    return toPage(await useContent(event).getEntry("pages", slug), readOrigins(event));
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "Read one of the site's configured WordPress pages",
        responses: {
            200: { description: "OK" },
            404: { description: "The slug isn't a configured page, or WordPress has no such page" },
        },
    },
});
