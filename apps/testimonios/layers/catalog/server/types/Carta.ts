import type { Picture } from "#layers/catalog/shared/types/Picture";
import type { Protagonist } from "#layers/catalog/shared/types/Protagonist";

export interface Carta extends Protagonist {
    slug: string;
    html: string;
    date?: string;
    image?: Picture;
}
