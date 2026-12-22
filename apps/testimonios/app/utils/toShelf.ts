import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { Directory } from "~/types/Directory";
import type { ShelfBook } from "~/types/ShelfBook";

const NAMES = 2;

/** Every title, volumes first, each with how many protagonists it holds and its best-known names. */
export const toShelf = ({ people }: Directory, libros: Libro[]): ShelfBook[] =>
    libros.map((libro) => {
        const inside = people.filter((person) => person.books.includes(libro.slug));

        return {
            ...toDirectoryBook(libro),
            people: inside.length,
            names: [...inside]
                .sort(byFeatured)
                .slice(0, NAMES)
                .map(({ name }) => name),
        };
    });
