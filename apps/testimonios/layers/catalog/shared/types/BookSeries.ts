import type { BOOK_SERIES } from "#layers/catalog/shared/constants";

/** `TH` is Testimonios para la Historia and `PC` Personatges de Catalunya, as WordPress titles them. */
export type BookSeries = (typeof BOOK_SERIES)[number];
