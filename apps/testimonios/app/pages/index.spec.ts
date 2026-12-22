import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import { LATEST_VOLUME, WALL_FACES } from "#layers/catalog/shared/constants";
import type { Carta } from "#layers/catalog/shared/types/Carta";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import Home from "./index.vue";

const PORTRAIT = { src: "/f/ana.jpg", alt: "", width: 200, height: 250 };

const interview = (name: string, portrait?: typeof PORTRAIT): TestimonioSummary => ({
    kind: "entrevista",
    slug: name,
    path: `/entrevista/${name}/`,
    name,
    volumes: [],
    portrait,
});

const LATEST: Libro = {
    slug: LATEST_VOLUME,
    path: `/${LATEST_VOLUME}/`,
    title: "Empresarios de cosmética",
    series: "TH",
    cover: { src: "/b/cosmetica.webp", alt: "", width: 300, height: 400 },
    html: "",
    textLength: 0,
    protagonists: [],
    seo: { title: "Cosmética", description: "Noventa profesionales de la belleza." },
};

const letter = (index: number): Carta => ({
    slug: `carta-${index}`,
    name: `Firmante ${index}`,
    text: `Gracias ${index}.`,
    date: "2023-05-26",
});

const serve = () => {
    serveEndpoint("/api/testimonios/entrevista", () => [
        interview("ana", PORTRAIT),
        interview("berta"),
    ]);
    serveEndpoint("/api/testimonios/prologo", () => []);
    serveEndpoint("/api/libros", () => [LATEST]);
    serveEndpoint("/api/cartas", () => Array.from({ length: 12 }, (_, index) => letter(index)));
};

describe("home page", () => {
    it("shows only the protagonists with a portrait, and features the latest volume's description", async () => {
        serve();
        const wrapper = await mountSuspended(Home);

        const faces = new Set(
            wrapper.findAll("a[href^='/entrevista/']").map((link) => link.attributes("href")),
        );

        expect([[...faces], wrapper.find("article").text()]).toEqual([
            ["/entrevista/ana/"],
            expect.stringContaining("Noventa profesionales de la belleza."),
        ]);
    });

    it("opens the wall on the faces the list names, prologues among them", async () => {
        serve();
        const chosen = WALL_FACES.find((path) => path.startsWith("/prologo/"))!;
        const slug = chosen.split("/")[2]!;
        serveEndpoint("/api/testimonios/prologo", () => [
            { ...interview(slug, PORTRAIT), kind: "prologo", path: chosen },
        ]);
        const wrapper = await mountSuspended(Home);

        const links = wrapper
            .findAll("#protagonistas a[href]")
            .map((link) => link.attributes("href"));

        expect(links.slice(0, 2)).toEqual([chosen, "/entrevista/ana/"]);
    });

    it("shows the nine newest letters, not every one", async () => {
        serve();
        const wrapper = await mountSuspended(Home);

        expect(wrapper.findAll("[id^='carta-']")).toHaveLength(9);
    });
});
