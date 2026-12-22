import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";
import Portada from "~/components/portada/Portada.vue";
import ProtagonistGrid from "~/components/people/ProtagonistGrid.vue";
import TestimonioView from "./View.vue";

const PDF = "https://www.testimoniosparalahistoria.com/wp-content/uploads/2020/12/10.pdf";

// The one host the image module resizes from
const UPLOADS = "https://www.testimoniosparalahistoria.com/wp-content/uploads";

const TESTIMONIO: Testimonio = {
    kind: "entrevista",
    slug: "antoni-daura-i-jorba",
    path: "/entrevista/antoni-daura-i-jorba/",
    name: "Antoni Daura i Jorba",
    volumes: [
        {
            slug: "crisi-i-perspectiva",
            name: "TH, 6è VOLUM. Crisi i Perspectiva",
            path: "/crisi-i-perspectiva/",
        },
        { slug: "proleg", name: "Pròleg" },
    ],
    portrait: {
        src: "https://wp.test/daura.jpg",
        alt: "Antoni Daura i Jorba",
        width: 400,
        height: 500,
    },
    body: { format: "html", html: "<h2>Llibreria</h2><p>Llibres Parcir.</p>" },
    writtenOn: "2014-01-08",
    next: { name: "Bárbara Bosch", path: "/entrevista/barbara-bosch/" },
    book: {
        title: "Crisi i Perspectiva",
        path: "/crisi-i-perspectiva/",
        peers: [{ name: "Santiago Plans i Roger", path: "/entrevista/santiago-plans-i-roger/" }],
    },
};

const mount = (testimonio: Partial<Testimonio> = {}) =>
    mountSuspended(TestimonioView, { props: { testimonio: { ...TESTIMONIO, ...testimonio } } });

describe("testimonio view", () => {
    it("names the protagonist in the only h1 and renders their text", async () => {
        const wrapper = await mount();

        expect(wrapper.findAll("h1").map((h1) => h1.text())).toEqual(["Antoni Daura i Jorba"]);
        expect(wrapper.find("h2").text()).toBe("Llibreria");
    });

    it("leads back to its book, and to the others in it", async () => {
        const wrapper = await mount();

        expect(
            wrapper
                .find("header")
                .findAll("a")
                .map((link) => link.attributes("href")),
        ).toContain("/crisi-i-perspectiva/");
        expect(wrapper.find('a[href="/entrevista/santiago-plans-i-roger/"]').exists()).toBe(true);
    });

    it("drops the book and its peers for a testimonio on no volume page", async () => {
        const wrapper = await mount({ book: undefined });

        expect(wrapper.find('a[href="/crisi-i-perspectiva/"]').exists()).toBe(false);
    });

    it("offers the PDF in a new tab when the text is only a PDF", async () => {
        const wrapper = await mount({ body: { format: "pdf", url: PDF } });

        const link = wrapper.find(`a[href="${PDF}"]`);

        expect([link.exists(), link.attributes("target")]).toEqual([true, "_blank"]);
    });

    it("links only the neighbours it has", async () => {
        const wrapper = await mount();

        expect(wrapper.find('a[rel="prev"]').exists()).toBe(false);
        expect(wrapper.find('a[rel="next"]').attributes("href")).toBe("/entrevista/barbara-bosch/");
    });

    it("drops the neighbours' nav when there are none", async () => {
        const wrapper = await mount({ next: undefined });

        expect(wrapper.findAll("a[rel]")).toHaveLength(0);
    });

    it("shows the portrait in the file the home's wall and the grids reuse, so a face stays one file in the deploy", async () => {
        const portrait = { ...TESTIMONIO.portrait!, src: `${UPLOADS}/daura.jpg` };
        const person = { name: TESTIMONIO.name, portrait };

        const [page, wall, grid] = await Promise.all([
            mount({ portrait }),
            mountSuspended(Portada, { props: { people: [person] } }),
            mountSuspended(ProtagonistGrid, { props: { people: [person] } }),
        ]);

        const source = page.find("figure img").attributes("src");

        expect(source).toMatch(/^\/_ipx\//);

        expect([
            wall.find("[data-wall] img").attributes("src"),
            grid.find("img").attributes("src"),
        ]).toEqual([source, source]);
    });
});
