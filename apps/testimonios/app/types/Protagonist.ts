export interface Protagonist {
    name: string;
    role: string;
    image: string;
    /** A `srcset` with a 2× source, for a portrait the hero shows zoomed in. */
    srcset?: string;
    /** The protagonist's own page, once there is one. */
    to?: string;
}
