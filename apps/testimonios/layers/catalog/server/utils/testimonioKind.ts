import type { H3Event } from "h3";
import { TESTIMONIO_KINDS } from "#layers/catalog/shared/constants";
import type { TestimonioKind } from "#layers/catalog/shared/types/TestimonioKind";

const isTestimonioKind = (kind: string | undefined): kind is TestimonioKind =>
    TESTIMONIO_KINDS.includes(kind as TestimonioKind);

/** The route's kind, or a 404 before WordPress is asked for a type it doesn't have. */
export const readTestimonioKind = (event: H3Event): TestimonioKind => {
    const kind = getRouterParam(event, "kind");

    if (!isTestimonioKind(kind)) throw createError({ statusCode: 404, statusMessage: "Not found" });

    return kind;
};
