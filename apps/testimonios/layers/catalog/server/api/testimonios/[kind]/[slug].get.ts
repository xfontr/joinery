import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";
import type { TestimonioLink } from "#layers/catalog/shared/types/TestimonioLink";
import { toTestimonio } from "#layers/catalog/server/mappers/testimonio";
import { getTestimonioIndex } from "#layers/catalog/server/services/catalogIndex";
import { readTestimonioKind } from "#layers/catalog/server/utils/testimonioKind";

const toLink = (summary?: TestimonioLink): TestimonioLink | undefined =>
    summary && { name: summary.name, path: summary.path };

export default defineEventHandler(async (event): Promise<Testimonio> => {
    const kind = readTestimonioKind(event);
    const slug = getRouterParam(event, "slug", { decode: true }) ?? "";

    const [entry, index] = await Promise.all([
        useContent(event).getEntry(kind, slug),
        getTestimonioIndex(event, kind),
    ]);
    const testimonio = toTestimonio(entry, kind);
    const at = index.findIndex((summary) => summary.slug === entry.slug);

    return at === -1
        ? testimonio
        : { ...testimonio, previous: toLink(index[at - 1]), next: toLink(index[at + 1]) };
});

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "Read one interview or prologue, its text or its PDF, and its neighbours A to Z",
        responses: {
            200: { description: "OK" },
            404: { description: "No such kind, or WordPress has nothing under that slug" },
        },
    },
});
