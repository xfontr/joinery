import type { Picture } from "./Picture";
import type { Protagonist } from "./Protagonist";

export interface Carta extends Protagonist {
    slug: string;
    /** The letter as plain text, without the quotation marks WordPress wraps most of them in. */
    text: string;
    /** `YYYY-MM-DD`. */
    date?: string;
    image?: Picture;
}
