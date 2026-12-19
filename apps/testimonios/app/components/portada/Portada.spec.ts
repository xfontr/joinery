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

const stubMotion = (reduced: boolean) =>
    vi.stubGlobal(
        "matchMedia",
        vi.fn(() => ({ matches: reduced })),
    );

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

    it("serves each face the rendition its testimonio page shows, not WordPress's original", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });

        const face = wrapper.find("[data-wall] img[alt^='Persona 3 ']");

        expect(face.attributes("src")).toMatch(/^\/_ipx\/\S*s_480x600\/f\/3\.jpg$/);
    });

    it("loads lazily only the faces a phone hides, so a phone never fetches what it can't show", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });

        const lazy = wrapper
            .findAll("[data-wall] img")
            .map((image) => image.attributes("loading") === "lazy");

        expect([lazy.indexOf(true), lazy.slice(lazy.indexOf(true)).every(Boolean)]).toEqual([
            120,
            true,
        ]);
    });

    it("glides in to the big faces on its own once the intro has shown the whole wall", async () => {
        vi.useFakeTimers();
        stubMotion(false);
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });
        const wall = wrapper.find("[data-wall]");

        const before = wall.attributes("data-near");
        await vi.advanceTimersByTimeAsync(1800);

        expect([before, wall.attributes("data-near")]).toEqual([undefined, "true"]);
    });

    it("skips the intro's wait when the visitor asks for less motion", async () => {
        vi.useFakeTimers();
        stubMotion(true);
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, intro: true } });

        await vi.advanceTimersByTimeAsync(0);

        expect(wrapper.find("[data-wall]").attributes("data-near")).toBe("true");
    });

    it("reports the zoom as a toggle, so its state is heard and not only seen", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE } });
        const zoom = wrapper.find("button[aria-pressed]");

        const before = zoom.attributes("aria-pressed");
        await zoom.trigger("click");

        expect([before, zoom.attributes("aria-pressed")]).toEqual(["true", "false"]);
    });

    it("counts every protagonist, not only the wall's share of them", async () => {
        const wrapper = await mountSuspended(Portada, { props: { people: PEOPLE, total: 5793 } });

        expect(wrapper.text()).toContain("5793");
    });
});
