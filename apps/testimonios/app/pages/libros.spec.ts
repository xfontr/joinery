import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { DOMWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import Libros from "./libros.vue";

const book = (slug: string, overrides: Partial<Libro> = {}): Libro => ({
    slug,
    path: `/${slug}/`,
    title: slug,
    series: "TH",
    html: "",
    protagonists: [],
    ...overrides,
});

const serve = () => {
    serveEndpoint("/api/testimonios/entrevista", () => []);
    serveEndpoint("/api/libros", () => [
        book("especialitats-mediques-i", { series: "PC", field: "salud" }),
        book("el-proces", { field: "politica" }),
        book("recerca-cientifica", { series: "PC", field: "salud" }),
        book("la-web-de-dios", { path: "/obra/la-web-de-dios/", series: undefined }),
    ]);
};

const shown = (wrapper: Pick<DOMWrapper<Element>, "findAll">) =>
    wrapper.findAll("li a").map((link) => link.attributes("href"));

describe("books page", () => {
    it("shelves every title, the other titles after the collections", async () => {
        serve();

        expect(shown(await mountSuspended(Libros))).toEqual([
            "/el-proces/",
            "/especialitats-mediques-i/",
            "/recerca-cientifica/",
            "/obra/la-web-de-dios/",
        ]);
    });

    it("keeps to one field's books from a link that names it", async () => {
        serve();
        const wrapper = await mountSuspended(Libros, { route: "/libros/?ambito=salud" });

        expect(shown(wrapper)).toEqual(["/especialitats-mediques-i/", "/recerca-cientifica/"]);
    });
});
