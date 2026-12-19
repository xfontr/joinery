import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";
import ProtagonistGrid from "./ProtagonistGrid.vue";

const portrait = (id: number) => ({ src: `/f/${id}.jpg`, alt: "", width: 400, height: 500 });

const PEOPLE = [
    { name: "Adolfo Suárez", role: "Presidente del Gobierno", portrait: portrait(1) },
    {
        name: "Julia Otero",
        role: "Periodista",
        portrait: portrait(2),
        to: "/entrevista/julia-otero/",
    },
    { name: "Iñaki Gabilondo", role: "Periodista", portrait: portrait(3) },
] satisfies ProtagonistPortrait[];

const mountGrid = () =>
    mountSuspended(ProtagonistGrid, {
        props: { people: PEOPLE },
        slots: { title: ({ count }: { count: number }) => `${count} rostros` },
    });

describe("protagonist grid", () => {
    it("finds a name typed without its accents, and counts what it found", async () => {
        const wrapper = await mountGrid();

        await wrapper.find("input").setValue("suarez");

        expect([wrapper.find("h2").text(), wrapper.findAll("li").length]).toEqual(["1 rostros", 1]);
    });

    it("finds people by their role too", async () => {
        const wrapper = await mountGrid();

        await wrapper.find("input").setValue("periodista");

        expect(wrapper.findAll("li")).toHaveLength(2);
    });

    it("announces how many match, so a screen reader hears the search land", async () => {
        const wrapper = await mountGrid();

        await wrapper.find("input").setValue("periodista");

        expect(wrapper.find("[role='status']").text()).toContain("2");
    });

    it("says nothing matched instead of leaving an empty grid", async () => {
        const wrapper = await mountGrid();

        await wrapper.find("input").setValue("zzz");

        expect([wrapper.find("ul").exists(), wrapper.text()]).toEqual([
            false,
            expect.stringContaining("zzz"),
        ]);
    });

    it("serves each face the rendition its testimonio page shows, not WordPress's original", async () => {
        const wrapper = await mountGrid();

        const sources = wrapper.findAll("img").map((image) => image.attributes("src"));

        expect(sources[1]).toMatch(/^\/_ipx\/\S*s_480x600\/f\/2\.jpg$/);
    });

    it("links only a protagonist with a page and prints every role, so touch readers get it too", async () => {
        const wrapper = await mountGrid();

        const links = wrapper.findAll("li a").map((link) => link.attributes("href"));

        expect([links, wrapper.text()]).toEqual([
            ["/entrevista/julia-otero/"],
            expect.stringContaining("Presidente del Gobierno"),
        ]);
    });
});
