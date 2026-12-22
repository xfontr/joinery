import type { SEO } from "@joinery/content";
import type { BookField } from "./BookField";
import type { BookSeries } from "./BookSeries";
import type { Picture } from "./Picture";
import type { TestimonioSummary } from "./TestimonioSummary";

/** A book: a volume of the collection at `/<slug>/`, or one of the other titles at `/obra/<slug>/`. */
export interface Libro {
    slug: string;
    path: string;
    title: string;
    series?: BookSeries;
    /** The volume's number in its series, `4-5` for a double volume. */
    number?: string;
    /** A volume's field; other titles have none. */
    field?: BookField;
    cover?: Picture;
    html: string;
    /** The presentation's length in characters, without its markup. */
    textLength: number;
    /** A volume's interviews and prologues, A to Z; empty for any other title. */
    protagonists: TestimonioSummary[];
    seo?: SEO;
}
