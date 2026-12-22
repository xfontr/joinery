import type { Picture } from "./Picture";
import type { TestimonioSummary } from "./TestimonioSummary";

/** The volume page a testimonio is listed on, and some of the others listed with it. */
export interface TestimonioBook {
    title: string;
    path: string;
    cover?: Picture;
    /** A few of its other protagonists, A to Z around this one. */
    peers: Pick<TestimonioSummary, "name" | "role" | "path">[];
}
