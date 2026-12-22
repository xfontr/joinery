import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { DOMWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import Protagonistas from "./nuestros-protagonistas.vue";

// Terms `VOLUMES` maps to these two volume pages
const CRISI = { slug: "crisi-i-perspectiva", name: "Crisi", path: "/crisi-i-perspectiva/" };
const PROCES = { slug: "el-proces", name: "El procés", path: "/el-proces/" };

const interview = (name: string, volumes = [CRISI]): TestimonioSummary => ({
    kind: "entrevista",
    slug: name,
    path: `/entrevista/${name}/`,
    name,
    volumes,
});

const volume = ({ slug, name }: typeof CRISI): Libro => ({
    slug,
    path: `/${slug}/`,
    title: name,
    series: "TH",
    html: "",
    textLength: 0,
    protagonists: [],
});

const serve = () => {
    serveEndpoint("/api/testimonios/entrevista", () => [
        interview("Àlex Ribas"),
        interview("Berta Puig", [PROCES]),
        interview("Carla Vidal", [CRISI, PROCES]),
    ]);
    serveEndpoint("/api/testimonios/prologo", () => []);
    serveEndpoint("/api/libros", () => [volume(CRISI), volume(PROCES)]);
};

const listed = (wrapper: Pick<DOMWrapper<Element>, "findAll">) =>
    wrapper.findAll("section[id^='letra-'] a").map((link) => link.attributes("href"));

describe("protagonists page", () => {
    it("lists every protagonist without a filter, none held back behind a button", async () => {
        serve();

        expect(listed(await mountSuspended(Protagonistas))).toHaveLength(3);
    });

    it("lands on one book's people from a link that names it", async () => {
        serve();

        const wrapper = await mountSuspended(Protagonistas, {
            route: "/nuestros-protagonistas/?libro=el-proces",
        });

        expect(listed(wrapper)).toEqual(["/entrevista/Berta Puig/", "/entrevista/Carla Vidal/"]);
    });

    it("finds a name typed without its accent, from the header's search link", async () => {
        serve();

        const wrapper = await mountSuspended(Protagonistas, {
            route: "/nuestros-protagonistas/?q=alex",
        });

        expect(listed(wrapper)).toEqual(["/entrevista/Àlex Ribas/"]);
    });

    it("groups the people under each book they are in when asked to go book by book", async () => {
        serve();

        const wrapper = await mountSuspended(Protagonistas, {
            route: "/nuestros-protagonistas/?orden=libro",
        });

        const groups = wrapper.findAll("section h2").map((heading) => heading.text());

        expect(groups).toEqual(["Crisi", "El procés"]);
        expect(wrapper.findAll("a[href='/entrevista/Carla Vidal/']")).toHaveLength(2);
    });
});
