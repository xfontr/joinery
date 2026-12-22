import { BOOK_FIELDS, BOOK_SERIES } from "#layers/catalog/shared/constants";
import type { Directory } from "~/types/Directory";
import type { SiteMenu } from "~/types/SiteMenu";

const FACES = 8;
const LATEST = 5;

const numberOf = (number?: string): number => Number.parseInt(number ?? "", 10) || 0;

/** The header's panels from the directory: counts, a few known faces and the newest volumes. */
export const toSiteMenu = ({ books, people }: Directory, titles: number): SiteMenu => {
    const inBook = (slug: string): number =>
        people.filter((person) => person.books.includes(slug)).length;

    return {
        people: people.length,
        titles,
        faces: people
            .filter(({ featured, portrait }) => featured !== undefined && portrait)
            .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0))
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
        latest: books
            .filter(({ series, cover }) => series === "TH" && cover)
            .sort((a, b) => numberOf(b.number) - numberOf(a.number))
            .slice(0, LATEST)
            .map((book) => ({ ...book, people: inBook(book.slug) })),
    };
};
