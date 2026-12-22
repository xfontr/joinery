import type { BOOK_FIELDS } from "#layers/catalog/shared/constants";

export type BookField = (typeof BOOK_FIELDS)[number];
