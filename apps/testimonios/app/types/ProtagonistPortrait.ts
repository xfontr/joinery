import type { Protagonist } from "#layers/catalog/shared/types/Protagonist";

export interface ProtagonistPortrait extends Protagonist {
    image: string;
    /** A `srcset` with a 2× source, for a portrait the hero shows zoomed in. */
    srcset?: string;
    /** The protagonist's own page, once there is one. */
    to?: string;
}
