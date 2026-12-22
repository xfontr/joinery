import { describe, expect, it } from "vitest";
import type { Directory } from "~/types/Directory";
import type { DirectoryBook } from "~/types/DirectoryBook";
import type { DirectoryPerson } from "~/types/DirectoryPerson";
import { toSiteMenu } from "./toSiteMenu";

const PICTURE = { src: "/p.jpg", alt: "", width: 300, height: 400 };

const book = (slug: string, overrides: Partial<DirectoryBook> = {}): DirectoryBook => ({
    slug,
    title: slug,
    to: `/${slug}/`,
    series: "TH",
    field: "empresa",
    cover: PICTURE,
    ...overrides,
});

const person = (name: string, overrides: Partial<DirectoryPerson> = {}): DirectoryPerson => ({
    name,
    to: `/entrevista/${name}/`,
    books: [],
    ...overrides,
});

describe("toSiteMenu", () => {
    it("shows the chosen faces in their order and nobody unchosen or without a portrait", () => {
        const directory: Directory = {
            books: [],
            people: [
                person("ana"),
                person("berta", { featured: 1, portrait: PICTURE }),
                person("carla", { featured: 0, portrait: PICTURE }),
                person("dora", { featured: 2 }),
            ],
        };

        expect(toSiteMenu(directory, 0).faces.map(({ name }) => name)).toEqual(["carla", "berta"]);
    });

    it("offers the highest-numbered Testimonios volumes as the newest, with who is in each", () => {
        const directory: Directory = {
            books: [
                book("vol-2", { number: "2" }),
                book("vol-4-5", { number: "4-5" }),
                book("pc-9", { series: "PC", number: "9" }),
                book("vol-3", { number: "3", cover: undefined }),
            ],
            people: [
                person("ana", { books: ["vol-4-5"] }),
                person("berta", { books: ["vol-4-5"] }),
            ],
        };

        expect(toSiteMenu(directory, 0).latest.map(({ slug, people }) => [slug, people])).toEqual([
            ["vol-4-5", 2],
            ["vol-2", 0],
        ]);
    });

    it("lists only the fields some book belongs to", () => {
        const directory: Directory = {
            books: [book("a", { field: "salud" }), book("b", { field: "salud" })],
            people: [],
        };

        expect(toSiteMenu(directory, 0).fields).toEqual([{ field: "salud", books: 2 }]);
    });
});
