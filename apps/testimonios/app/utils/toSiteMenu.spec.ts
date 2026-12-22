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

        expect(
            toSiteMenu(directory, { people: 0, titles: 0 }).faces.map(({ name }) => name),
        ).toEqual(["carla", "berta"]);
    });

    it("offers the last Testimonios volumes in collection order as the newest, numbered or not", () => {
        const directory: Directory = {
            books: [
                book("vol-1", { number: "1" }),
                book("vol-11", { number: "11" }),
                book("pc-9", { series: "PC", number: "9" }),
                book("tomo-1"),
                book("sin-tapa", { cover: undefined }),
                book("tomo-2"),
            ],
            people: [
                person("ana", { books: ["tomo-2"] }),
                person("berta", { books: ["tomo-2", "vol-11"] }),
            ],
        };

        expect(
            toSiteMenu(directory, { people: 0, titles: 0 }).latest.map(({ slug, people }) => [
                slug,
                people,
            ]),
        ).toEqual([
            ["tomo-2", 2],
            ["tomo-1", 0],
            ["vol-11", 1],
            ["vol-1", 0],
        ]);
    });

    it("lists only the fields some book belongs to", () => {
        const directory: Directory = {
            books: [book("a", { field: "salud" }), book("b", { field: "salud" })],
            people: [],
        };

        expect(toSiteMenu(directory, { people: 0, titles: 0 }).fields).toEqual([
            { field: "salud", books: 2 },
        ]);
    });
});
