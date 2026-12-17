import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";
import { toTestimonio } from "#layers/catalog/server/mappers/testimonio";
import { readTestimonioKind } from "#layers/catalog/server/utils/testimonioKind";

export default defineEventHandler(async (event): Promise<Testimonio> => {
    const kind = readTestimonioKind(event);
    const slug = getRouterParam(event, "slug", { decode: true }) ?? "";

    return toTestimonio(await useContent(event).getEntry(kind, slug), kind);
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "Read one interview or prologue, its text or its PDF",
        responses: {
            200: { description: "OK" },
            404: { description: "No such kind, or WordPress has nothing under that slug" },
        },
    },
});
