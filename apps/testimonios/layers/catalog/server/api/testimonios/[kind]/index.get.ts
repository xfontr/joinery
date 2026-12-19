import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { getTestimonioIndex } from "#layers/catalog/server/services/catalogIndex";
import { readTestimonioKind } from "#layers/catalog/server/utils/testimonioKind";

export default defineEventHandler((event): Promise<TestimonioSummary[]> =>
    getTestimonioIndex(event, readTestimonioKind(event)),
);

defineRouteMeta({
    openAPI: {
        tags: ["Catalog"],
        summary: "List every interview or prologue, A to Z by the protagonist's name",
    },
});
