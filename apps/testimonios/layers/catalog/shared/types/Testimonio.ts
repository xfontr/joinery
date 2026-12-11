import type { SEO } from "@joinery/content";
import type { TestimonioBody } from "./TestimonioBody";
import type { TestimonioSummary } from "./TestimonioSummary";

export interface Testimonio extends TestimonioSummary {
    body: TestimonioBody;
    /** `YYYY-MM-DD`, from the "Texto del" line a text opens with, when it has one. */
    writtenOn?: string;
    seo?: SEO;
}
