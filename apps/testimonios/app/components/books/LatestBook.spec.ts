import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Book } from "~/types/Book";
import LatestBook from "./LatestBook.vue";

const cover = (src: string) => ({ src, alt: "", width: 600, height: 800 });

const BOOK = { title: "Crisis de la vivienda", cover: cover("/b/1.webp") } satisfies Book;

describe("latest book", () => {
    it("leaves the cover unnamed, so a screen reader hears the title once, from the heading", async () => {
        const wrapper = await mountSuspended(LatestBook, {
            props: { book: BOOK, number: 19, eyebrow: "Novedad · 2026" },
        });

        expect([wrapper.find("img").attributes("alt"), wrapper.find("h3").text()]).toEqual([
            "",
            BOOK.title,
        ]);
    });

    it("serves the cover a rendition, not WordPress's original", async () => {
        const wrapper = await mountSuspended(LatestBook, {
            props: { book: BOOK, eyebrow: "Novedad · 2026" },
        });

        expect(wrapper.find("img").attributes("src")).toMatch(/^\/_ipx\/\S*\/b\/1\.webp$/);
    });
});
