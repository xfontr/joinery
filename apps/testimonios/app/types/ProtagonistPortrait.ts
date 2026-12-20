import type { Picture } from "#layers/catalog/shared/types/Picture";
import type { IndexEntry } from "./IndexEntry";

export interface ProtagonistPortrait extends IndexEntry {
    portrait: Picture;
}
