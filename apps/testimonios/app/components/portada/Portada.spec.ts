import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";
import Portada from "./Portada.vue";

const PEOPLE = Array.from(
    { length: 40 },
    (_, index) =>
        ({
            name: `Persona ${index}`,
            role: `Cargo ${index}`,
            portrait: { src: `/f/${index}.jpg`, alt: "", width: 400, height: 500 },
        }) satisfies ProtagonistPortrait,
);

const stubScreen = ({ wide, reduced = false }: { wide: boolean; reduced?: boolean }) =>
    vi.stubGlobal(
        "matchMedia",
        vi.fn((query: string) => ({ matches: query.includes("reduced-motion") ? reduced : wide })),
    );

const loadFaces = async (wrapper: Awaited<ReturnType<typeof mountSuspended>>): Promise<void> => {
    for (const image of wrapper.findAll("[data-wall] img")) await image.trigger("load");
};

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("portada", () => {
    it("keeps every face out of the tab order, so the content is one stop away, not 160", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });

        const wall = wrapper.find("[data-wall]");

        expect(wall.findAll("[tabindex], a, button")).toHaveLength(0);
    });

    it("names each face with its role, so a screen reader hears who is on the wall", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });

        const alts = wrapper.findAll("[data-wall] img").map((image) => image.attributes("alt"));

        expect(alts).toContain("Persona 3 · Cargo 3");
    });

    it("serves each face a rendition, not WordPress's original", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });

        const face = wrapper.find("[data-wall] img[alt^='Persona 3 ']");

        expect(face.attributes("src")).toMatch(/^\/_ipx\/\S*\/f\/3\.jpg$/);
    });

    it("loads lazily only the faces a phone hides, so a phone never fetches what it can't show", async () => {
        stubScreen({ wide: false });
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });

        const lazy = wrapper
            .findAll("[data-wall] img")
            .map((image) => image.attributes("loading") === "lazy");

        expect([
            lazy.length,
            lazy.indexOf(true),
            lazy.slice(lazy.indexOf(true)).every(Boolean),
        ]).toEqual([160, 120, true]);
    });

    it("fetches only the close-up's faces first on a wide screen, so the first view loads fast", async () => {
        stubScreen({ wide: true });
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });

        expect(wrapper.findAll("[data-wall] img")).toHaveLength(40);
    });

    it("fetches the rest of the wall, all at once, once the close-up's faces have loaded", async () => {
        stubScreen({ wide: true });
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });

        await loadFaces(wrapper);
        const images = wrapper.findAll("[data-wall] img");

        expect([
            images.length,
            images.some((image) => image.attributes("loading") === "lazy"),
        ]).toEqual([160, false]);
    });

    it("opens on the close-up and pulls back once every face has loaded", async () => {
        vi.useFakeTimers();
        stubScreen({ wide: true });
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });
        const wall = wrapper.find("[data-wall]");

        const before = wall.attributes("data-near");
        await loadFaces(wrapper);
        await loadFaces(wrapper);
        await vi.advanceTimersByTimeAsync(1800);

        expect([before, wall.attributes("data-near")]).toEqual(["true", undefined]);
    });

    it("stays on the close-up while the far faces are still loading", async () => {
        vi.useFakeTimers();
        stubScreen({ wide: true });
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });

        await loadFaces(wrapper);
        await vi.advanceTimersByTimeAsync(1800);

        expect(wrapper.find("[data-wall]").attributes("data-near")).toBe("true");
    });

    it("skips the intro's wait when the visitor asks for less motion", async () => {
        vi.useFakeTimers();
        stubScreen({ wide: true, reduced: true });
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });

        await vi.advanceTimersByTimeAsync(0);
        await loadFaces(wrapper);
        await loadFaces(wrapper);

        expect(wrapper.find("[data-wall]").attributes("data-near")).toBeUndefined();
    });

    it("never pulls back from a zoom the visitor chose", async () => {
        vi.useFakeTimers();
        stubScreen({ wide: true });
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });
        const zoom = wrapper.find("button[aria-pressed]");

        await zoom.trigger("click");
        await zoom.trigger("click");
        await loadFaces(wrapper);
        await loadFaces(wrapper);
        await vi.advanceTimersByTimeAsync(1800);

        expect(wrapper.find("[data-wall]").attributes("data-near")).toBe("true");
    });

    it("reports the zoom as a toggle, so its state is heard and not only seen", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });
        const zoom = wrapper.find("button[aria-pressed]");

        const before = zoom.attributes("aria-pressed");
        await zoom.trigger("click");

        expect([before, zoom.attributes("aria-pressed")]).toEqual(["true", "false"]);
    });
});
