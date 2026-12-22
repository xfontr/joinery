import { BOOK_FIELDS, BOOK_SERIES } from "#layers/catalog/shared/constants";
import type { Directory } from "~/types/Directory";
import type { DirectoryPerson } from "~/types/DirectoryPerson";
import type { SiteMenu } from "~/types/SiteMenu";

const FACES = 8;
const LATEST = 5;

type Portrayed = DirectoryPerson & Required<Pick<DirectoryPerson, "portrait">>;

const isFeaturedFace = (person: DirectoryPerson): person is Portrayed =>
    person.featured !== undefined && Boolean(person.portrait);

const facesOf = (people: DirectoryPerson[]): SiteMenu["faces"] => {
    const best = people.filter(isFeaturedFace).sort(byFeatured).slice(0, FACES);

    return best.map(({ name, role, to, portrait }) => ({ name, role, to, portrait }));
};

const latestOf = ({ books, people }: Directory): SiteMenu["latest"] => {
    // `books` keeps the collection's order, earliest first
    const newest = books
        .filter(({ series, cover }) => series === "TH" && cover)
        .toReversed()
        .slice(0, LATEST);

    return newest.map((book) => ({
        ...book,
        people: people.filter((person) => person.books.includes(book.slug)).length,
    }));
};

/** The header's panels from every interview and prologue: a few known faces and the newest volumes. */
export const toSiteMenu = (
    directory: Directory,
    totals: Pick<SiteMenu, "people" | "titles">,
): SiteMenu => {
    const { books } = directory;

    const fields = BOOK_FIELDS.map((field) => ({
        field,
        books: books.filter((book) => book.field === field).length,
    }));

    return {
        ...totals,
        faces: facesOf(directory.people),
        fields: fields.filter(({ books: count }) => count),
        series: BOOK_SERIES.map((series) => ({
            series,
            books: books.filter((book) => book.series === series).length,
        })),
        latest: latestOf(directory),
    };
};
