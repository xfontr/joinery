import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import type { Directory } from "~/types/Directory";
import type { DirectoryBook } from "~/types/DirectoryBook";

export const toDirectoryBook = ({
    slug,
    title,
    path,
    series,
    number,
    field,
    cover,
}: Libro): DirectoryBook => ({ slug, title, to: path, series, number, field, cover });

/** The volumes, in collection order, and every protagonist A to Z with the volumes they are in. */
export const toDirectory = (
    testimonios: TestimonioSummary[],
    libros: Libro[],
    chosen: readonly string[],
): Directory => {
    const volumes = libros.filter(({ series }) => series);
    const slugOf = new Map(volumes.map(({ path, slug }) => [path, slug]));
    const rank = featuredRank(chosen);

    return {
        books: volumes.map(toDirectoryBook),
        people: testimonios.map(({ name, role, path, volumes: terms, portrait }) => {
            const featured = rank(path);

            return {
                name,
                role,
                to: path,
                books: [...new Set(terms.flatMap((term) => slugOf.get(term.path ?? "") ?? []))],
                ...(featured === undefined ? {} : { featured, portrait }),
            };
        }),
    };
};
