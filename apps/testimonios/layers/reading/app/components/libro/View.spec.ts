import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import Bookshelf from "~/components/books/Bookshelf.vue";
import LatestBook from "~/components/books/LatestBook.vue";
import LibroView from "./View.vue";

// The one host the image module resizes from
const UPLOADS = "https://www.testimoniosparalahistoria.com/wp-content/uploads";

const PROTAGONIST: TestimonioSummary = {
    kind: "entrevista",
    slug: "antoni-daura-i-jorba",
    path: "/entrevista/antoni-daura-i-jorba/",
    name: "Antoni Daura i Jorba",
    volumes: [],
    portrait: { src: "https://wp.test/daura.jpg", alt: "", width: 400, height: 500 },
};

const VOLUME: Libro = {
    slug: "crisi-i-perspectiva",
    path: "/crisi-i-perspectiva/",
    title: "Crisi i Perspectiva",
    series: "TH",
    number: "6",
    cover: {
        src: "https://wp.test/crisi.png",
        alt: "Crisi i Perspectiva",
        width: 300,
        height: 300,
    },
    html: "<p>Una obra necessària.</p>",
    textLength: 21,
    protagonists: [
        PROTAGONIST,
        {
            ...PROTAGONIST,
            slug: "sense-foto",
            path: "/entrevista/sense-foto/",
            name: "Sense foto",
            portrait: undefined,
        },
    ],
};

const mount = (libro: Partial<Libro> = {}) =>
    mountSuspended(LibroView, { props: { libro: { ...VOLUME, ...libro } } });

describe("libro view", () => {
    it("titles the book in the only h1 on its cover and copy", async () => {
        const wrapper = await mount();

        expect(wrapper.findAll("h1").map((h1) => h1.text())).toEqual(["Crisi i Perspectiva"]);
        expect(wrapper.find('img[alt="Crisi i Perspectiva"]').exists()).toBe(true);
        expect(wrapper.text()).toContain("Una obra necessària.");
    });

    it("links every protagonist to their testimonio, those without a portrait too", async () => {
        const wrapper = await mount();

        const links = wrapper.findAll("#dentro li a").map((link) => link.attributes("href"));

        expect(links).toEqual(["/entrevista/antoni-daura-i-jorba/", "/entrevista/sense-foto/"]);
    });

    it("folds a long presentation behind a toggle and shows a short one whole", async () => {
        const text = "Una obra necessària. ".repeat(40);
        const long = await mount({ html: `<p>${text}</p>`, textLength: text.length });
        const toggle = long.find("button[aria-expanded]");

        await toggle.trigger("click");

        expect(toggle.attributes("aria-expanded")).toBe("true");
        expect((await mount()).find("button[aria-expanded]").exists()).toBe(false);
    });

    it("searches a long book's protagonists by name, whatever the accents", async () => {
        const people = [
            "Àngel Font",
            "Berta Puig",
            ...Array.from({ length: 12 }, (_, i) => `Persona ${i}`),
        ];

        const wrapper = await mount({
            protagonists: people.map((name) => ({
                ...PROTAGONIST,
                slug: name,
                path: `/entrevista/${name}/`,
                name,
                portrait: undefined,
            })),
        });

        await wrapper.find("#dentro input[type='search']").setValue("angel");

        expect(wrapper.findAll("#dentro li a").map((link) => link.text())).toEqual(["Àngel Font"]);
    });

    it("shows another title without an empty protagonists band", async () => {
        const wrapper = await mount({ protagonists: [], series: undefined, number: undefined });

        expect(wrapper.find("input[type='search']").exists()).toBe(false);
    });

    it("shows the cover in the file the home's shelves and latest book reuse, so a book stays one file in the deploy", async () => {
        const cover = { ...VOLUME.cover!, src: `${UPLOADS}/crisi.png` };
        const book = { title: VOLUME.title, cover };

        const [page, shelf, latest] = await Promise.all([
            mount({ cover }),
            mountSuspended(Bookshelf, { props: { title: "TH", books: [book] } }),
            mountSuspended(LatestBook, { props: { book, eyebrow: "Novedad" } }),
        ]);

        const source = page.find("header img").attributes("src");

        expect(source).toMatch(/^\/_ipx\//);

        expect([shelf.find("img").attributes("src"), latest.find("img").attributes("src")]).toEqual(
            [source, source],
        );
    });
});
