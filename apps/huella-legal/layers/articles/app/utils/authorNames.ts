export const authorNames = (authors: Pick<Author, "name">[], locale: string): string =>
    new Intl.ListFormat(locale, { type: "conjunction" }).format(authors.map(({ name }) => name));
