import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import { h } from "vue";
import Section from "./Section.vue";

describe("contact section", () => {
    // Every "Pide cita" and "Cuéntame" on a page links to this anchor
    it("answers at #contacto, where the page's calls to action land", async () => {
        const wrapper = await mountSuspended(Section);

        expect(wrapper.find("section").attributes("id")).toBe("contacto");
    });

    it("renders the form it is given beside the direct ways to reach the practice", async () => {
        const wrapper = await mountSuspended(Section, { slots: { default: () => h("form") } });

        expect(wrapper.find("#contacto form").exists()).toBe(true);
    });

    it("dials the practice's number from the call button", async () => {
        const wrapper = await mountSuspended(Section);

        expect(wrapper.find("a[href^='tel:']").attributes("href")).toBe("tel:+34696444088");
    });
});
