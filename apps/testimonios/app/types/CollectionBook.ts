import type { BookSeries } from "#layers/catalog/shared/types/BookSeries";
import type { Book } from "./Book";

export interface CollectionBook extends Book {
    series?: BookSeries;
    /** The volume's number in its series, `4-5` for a double volume. */
    number?: string;
    description?: string;
}
