import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Quote } from "~/types/Quote";
import QuoteGrid from "./QuoteGrid.vue";

const QUOTES = [
    { text: "Obras como la suya son necesarias.", name: "Xavier Trias", role: "Exalcalde" },
    { text: "Una búsqueda apasionada.", name: "Fernando Ónega", role: "Periodista" },
] satisfies Quote[];

describe("quote grid", () => {
    it("credits each quote to its own author, with the opening mark hidden from screen readers", async () => {
        const wrapper = await mountSuspended(QuoteGrid, { props: { quotes: QUOTES } });

        const figures = wrapper
            .findAll("figure")
            .map((figure) => [
                figure.find("blockquote [aria-hidden='true']").text(),
                figure.find("figcaption b").text(),
            ]);

        expect(figures).toEqual([
            ["“", "Xavier Trias"],
            ["“", "Fernando Ónega"],
        ]);
    });
});
