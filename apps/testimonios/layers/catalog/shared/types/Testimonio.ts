import type { SEO } from "@joinery/content";
import type { TestimonioBody } from "./TestimonioBody";
import type { TestimonioBook } from "./TestimonioBook";
import type { TestimonioLink } from "./TestimonioLink";
import type { TestimonioSummary } from "./TestimonioSummary";

export interface Testimonio extends TestimonioSummary {
    body: TestimonioBody;
    /** `YYYY-MM-DD`, from the "Texto del" line a text opens with, when it has one. */
    writtenOn?: string;
    /** An ISO instant, from WordPress's publication date. */
    publishedAt?: string;
    seo?: SEO;
    /** Its neighbours of the same kind, A to Z by name as the index reads. */
    previous?: TestimonioLink;
    next?: TestimonioLink;
    book?: TestimonioBook;
}
