import { BOOK_FIELDS, BOOK_SERIES } from "#layers/catalog/shared/constants";
import type { Directory } from "~/types/Directory";
import type { SiteMenu } from "~/types/SiteMenu";

const FACES = 8;
const LATEST = 5;

/** The header's panels from every interview and prologue: a few known faces and the newest volumes. */
export const toSiteMenu = (
    { books, people }: Directory,
    totals: Pick<SiteMenu, "people" | "titles">,
): SiteMenu => {
    const inBook = (slug: string): number =>
        people.filter((person) => person.books.includes(slug)).length;

    return {
        ...totals,
        faces: people
            .filter(({ featured, portrait }) => featured !== undefined && portrait)
            .sort(byFeatured)
            .slice(0, FACES)
            .flatMap(({ name, role, to, portrait }) =>
                portrait ? [{ name, role, to, portrait }] : [],
            ),
        fields: BOOK_FIELDS.map((field) => ({
            field,
            books: books.filter((book) => book.field === field).length,
        })).filter(({ books: count }) => count),
        series: BOOK_SERIES.map((series) => ({
            series,
            books: books.filter((book) => book.series === series).length,
        })),
        // `books` keeps the collection's order, earliest first
        latest: books
            .filter(({ series, cover }) => series === "TH" && cover)
            .toReversed()
            .slice(0, LATEST)
            .map((book) => ({ ...book, people: inBook(book.slug) })),
    };
};
