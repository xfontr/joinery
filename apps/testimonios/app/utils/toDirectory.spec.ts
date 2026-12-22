import { describe, expect, it } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { toDirectory } from "./toDirectory";

const PORTRAIT = { src: "/f.jpg", alt: "", width: 400, height: 500 };

const book = (slug: string, series?: Libro["series"]): Libro => ({
    slug,
    path: series ? `/${slug}/` : `/obra/${slug}/`,
    title: slug,
    series,
    html: "",
    textLength: 0,
    protagonists: [],
});

const person = (slug: string, terms: { slug: string; path?: string }[]): TestimonioSummary => ({
    kind: "entrevista",
    slug,
    path: `/entrevista/${slug}/`,
    name: slug,
    volumes: terms.map((term) => ({ name: term.slug, ...term })),
    portrait: PORTRAIT,
});

const LIBROS = [book("crisi", "TH"), book("advocats", "PC"), book("novela")];

describe("toDirectory", () => {
    it("files each person under the volumes their terms have a page for, once each", () => {
        const { people } = toDirectory(
            [
                person("ana", [
                    { slug: "6e-volum", path: "/crisi/" },
                    { slug: "6e-volum-bis", path: "/crisi/" },
                    { slug: "advocats", path: "/advocats/" },
                    { slug: "proleg" },
                ]),
            ],
            LIBROS,
            [],
        );

        expect(people[0]?.books).toEqual(["crisi", "advocats"]);
    });

    it("leaves the titles outside the collection off the books, since nobody is filed under them", () => {
        const { books } = toDirectory([], LIBROS, []);

        expect(books.map(({ slug }) => slug)).toEqual(["crisi", "advocats"]);
    });

    it("ranks only the chosen, even when WordPress percent-encodes their slug, and keeps no one else's portrait", () => {
        const { people } = toDirectory([person("muñoz", []), person("berta", [])], LIBROS, [
            "/entrevista/berta/",
            "/entrevista/mu%C3%B1oz/",
        ]);

        expect(people.map(({ featured, portrait }) => [featured, Boolean(portrait)])).toEqual([
            [1, true],
            [0, true],
        ]);
        expect(toDirectory([person("ana", [])], LIBROS, []).people[0]?.portrait).toBeUndefined();
    });
});
