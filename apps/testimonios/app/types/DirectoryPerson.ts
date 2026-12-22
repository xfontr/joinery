import type { Picture } from "#layers/catalog/shared/types/Picture";
import type { IndexEntry } from "./IndexEntry";

export interface DirectoryPerson extends IndexEntry {
    to: string;
    /** The slugs of the volumes they appear in. */
    books: string[];
    /** Their place among the best known, from 0; unset for everyone else. */
    featured?: number;
    /** Only a featured person's, since 5,800 portraits would swell the payload. */
    portrait?: Picture;
}
