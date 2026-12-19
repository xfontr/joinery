import type { IndexEntry } from "./IndexEntry";

export interface ProtagonistPortrait extends IndexEntry {
    image: string;
    /** A `srcset` with a 2× source, for a portrait the hero shows zoomed in. */
    srcset?: string;
}
