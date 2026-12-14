import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { DOMWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";
import AzIndex from "./AzIndex.vue";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Four names a letter, more than the preview shows
const PEOPLE = [...LETTERS].flatMap((letter) =>
    [1, 2, 3, 4].map(
        (index) =>
            ({
                name: `${letter}lvaro ${index}`,
                role: `Cargo ${letter}${index}`,
                image: `/f/${letter}${index}.jpg`,
            }) satisfies ProtagonistPortrait,
    ),
);

const headings = (wrapper: Pick<DOMWrapper<Element>, "findAll">) =>
    wrapper.findAll("h3").map((heading) => heading.text());

afterEach(() => {
    vi.restoreAllMocks();
});

describe("A–Z index", () => {
    it("files an accented name under its plain letter, in alphabetical order", async () => {
        const people = [
            { name: "Ángel Font", role: "", image: "/1.jpg" },
            { name: "Beatriz", role: "", image: "/2.jpg" },
            { name: "Albert", role: "", image: "/3.jpg" },
        ] satisfies ProtagonistPortrait[];
        const wrapper = await mountSuspended(AzIndex, { props: { people } });

        const firstGroup = wrapper
            .find("section ul")
            .findAll("b")
            .map((name) => name.text());

        expect([headings(wrapper), firstGroup]).toEqual([
            ["A", "B"],
            ["Albert", "Ángel Font"],
        ]);
    });

    it("previews whole letters and offers the rest, instead of cutting a letter in half", async () => {
        const wrapper = await mountSuspended(AzIndex, { props: { people: PEOPLE } });

        const shown = wrapper.findAll("section");

        expect(shown.length).toBeLessThan(LETTERS.length);
        expect(shown.every((section) => section.findAll("li").length === 4)).toBe(true);
        expect(wrapper.find("button").exists()).toBe(true);
    });

    it("shows every letter once the reader asks for all of them", async () => {
        const wrapper = await mountSuspended(AzIndex, { props: { people: PEOPLE } });

        await wrapper.find("button").trigger("click");

        expect([headings(wrapper).length, wrapper.find("button").exists()]).toEqual([
            LETTERS.length,
            false,
        ]);
    });

    it("opens the whole index before jumping to a letter it was hiding", async () => {
        const scrollIntoView = vi.fn();
        vi.spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(scrollIntoView);
        const wrapper = await mountSuspended(AzIndex, {
            props: { people: PEOPLE },
            attachTo: document.body,
        });

        await wrapper.find("nav a[href='#indice-m']").trigger("click");
        await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalled());

        expect(document.activeElement?.id).toBe("indice-m");
        wrapper.unmount();
    });

    it("searches the whole index, not just the preview, and says when nothing matches", async () => {
        const wrapper = await mountSuspended(AzIndex, { props: { people: PEOPLE } });
        const input = wrapper.find("input");

        await input.setValue("cargo z4");
        const found = headings(wrapper);
        await input.setValue("nadie");

        expect([found, wrapper.find("section").exists(), wrapper.text()]).toEqual([
            ["Z"],
            false,
            expect.stringContaining("nadie"),
        ]);
    });
});
