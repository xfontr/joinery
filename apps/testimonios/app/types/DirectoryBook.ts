import type { BookField } from "#layers/catalog/shared/types/BookField";
import type { BookSeries } from "#layers/catalog/shared/types/BookSeries";
import type { Picture } from "#layers/catalog/shared/types/Picture";

export interface DirectoryBook {
    slug: string;
    title: string;
    to: string;
    series?: BookSeries;
    number?: string;
    field?: BookField;
    cover?: Picture;
}
