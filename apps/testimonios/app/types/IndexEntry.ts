import type { Protagonist } from "#layers/catalog/shared/types/Protagonist";

export interface IndexEntry extends Protagonist {
    /** The protagonist's own page, once there is one. */
    to?: string;
}
