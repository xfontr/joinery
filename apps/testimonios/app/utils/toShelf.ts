import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { Directory } from "~/types/Directory";
import type { DirectoryPerson } from "~/types/DirectoryPerson";
import type { ShelfBook } from "~/types/ShelfBook";

const NAMES = 2;

const byFame = (a: DirectoryPerson, b: DirectoryPerson): number =>
    (a.featured ?? Infinity) - (b.featured ?? Infinity);

/** Every title, volumes first, each with how many protagonists it holds and its best-known names. */
export const toShelf = ({ people }: Directory, libros: Libro[]): ShelfBook[] =>
    libros.map((libro) => {
        const inside = people.filter((person) => person.books.includes(libro.slug));

        return {
            ...toDirectoryBook(libro),
            people: inside.length,
            names: [...inside]
                .sort(byFame)
                .slice(0, NAMES)
                .map(({ name }) => name),
        };
    });
