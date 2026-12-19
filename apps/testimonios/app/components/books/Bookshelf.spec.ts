import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Book } from "~/types/Book";
import Bookshelf from "./Bookshelf.vue";

const cover = (src: string) => ({ src, alt: "", width: 600, height: 800 });

const BOOKS = [
    {
        title: "Crisis de la vivienda",
        cover: cover("/b/1.webp"),
        year: "2026",
        to: "/libro/crisis/",
    },
    { title: "El último eco", cover: cover("/b/2.webp") },
] satisfies Book[];

describe("bookshelf", () => {
    it("serves each cover the rendition its book page shows, not WordPress's original", async () => {
        const wrapper = await mountSuspended(Bookshelf, {
            props: { title: "Testimonios para la Historia", books: BOOKS },
        });

        expect(wrapper.find("img").attributes("src")).toMatch(/^\/_ipx\/\S*s_720x960\/b\/1\.webp$/);
    });

    it("links only a book with a page of its own, so no cover leads nowhere", async () => {
        const wrapper = await mountSuspended(Bookshelf, {
            props: { title: "Testimonios para la Historia", books: BOOKS },
        });

        const links = wrapper.findAll("a").map((link) => [link.attributes("href"), link.text()]);

        expect(links).toEqual([["/libro/crisis/", "Crisis de la vivienda"]]);
    });
});
