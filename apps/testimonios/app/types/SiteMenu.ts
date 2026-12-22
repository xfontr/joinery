import type { BookField } from "#layers/catalog/shared/types/BookField";
import type { BookSeries } from "#layers/catalog/shared/types/BookSeries";
import type { DirectoryBook } from "./DirectoryBook";
import type { ProtagonistPortrait } from "./ProtagonistPortrait";

/** What the header's panels show, small since every page's payload carries it. */
export interface SiteMenu {
    people: number;
    titles: number;
    faces: ProtagonistPortrait[];
    fields: { field: BookField; books: number }[];
    series: { series: BookSeries; books: number }[];
    latest: (DirectoryBook & { people: number })[];
}
