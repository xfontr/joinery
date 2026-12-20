import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { CollectionBook } from "~/types/CollectionBook";
import Collection from "./Collection.vue";

const cover = (src: string) => ({ src, alt: "", width: 600, height: 800 });

const LATEST = {
    title: "La transición",
    cover: cover("/b/1.webp"),
    to: "/la-transicion/",
    series: "TH",
    description: "Sesenta personalidades.",
} satisfies CollectionBook;

const BOOKS = [
    { title: "La transición", cover: cover("/b/1.webp"), to: "/la-transicion/", series: "TH" },
    { title: "La web de Dios", cover: cover("/b/2.webp"), to: "/obra/la-web-de-dios/" },
    { title: "Crisi i perspectiva", cover: cover("/b/3.webp"), to: "/crisi/", series: "TH" },
    { title: "Fundacions", cover: cover("/b/4.webp"), to: "/fundacions/", series: "PC" },
] satisfies CollectionBook[];

describe("home collection", () => {
    it("shelves each book under its own series, the other titles last", async () => {
        const wrapper = await mountSuspended(Collection, { props: { books: BOOKS } });

        const shelves = wrapper
            .findAll("section section")
            .map((shelf) => shelf.findAll("a").map((link) => link.attributes("href")));

        expect(shelves).toEqual([
            ["/la-transicion/", "/crisi/"],
            ["/fundacions/"],
            ["/obra/la-web-de-dios/"],
        ]);
    });

    it("renders the latest volume's description in its feature", async () => {
        const wrapper = await mountSuspended(Collection, {
            props: {
                books: BOOKS,
                latest: LATEST,
            },
        });

        expect(wrapper.find("article").text()).toContain("Sesenta personalidades.");
    });
});
