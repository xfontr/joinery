import { describe, expect, it } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { DirectoryPerson } from "~/types/DirectoryPerson";
import { toShelf } from "./toShelf";

const LIBRO: Libro = {
    slug: "crisi",
    path: "/crisi/",
    title: "Crisi i Perspectiva",
    series: "TH",
    html: "",
    textLength: 0,
    protagonists: [],
};

const person = (name: string, books: string[], featured?: number): DirectoryPerson => ({
    name,
    to: `/entrevista/${name}/`,
    books,
    featured,
});

describe("toShelf", () => {
    it("names a book's best-known people first, then the rest A to Z, and counts everyone inside", () => {
        const [shelf] = toShelf(
            {
                books: [],
                people: [
                    person("Ana", ["crisi"]),
                    person("Berta", ["crisi"], 4),
                    person("Carla", ["otro"], 0),
                    person("Dora", ["crisi"]),
                ],
            },
            [LIBRO],
        );

        expect([shelf?.names, shelf?.people]).toEqual([["Berta", "Ana"], 3]);
    });
});
