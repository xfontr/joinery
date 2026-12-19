import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Hero from "./Hero.vue";

describe("hero", () => {
    it("sends the appointment button to the contact section on the same page", async () => {
        const wrapper = await mountSuspended(Hero);

        expect(wrapper.find("a[href='/#contacto']").exists()).toBe(true);
    });

    it("opens WhatsApp in a new tab, so the site stays open behind the chat", async () => {
        const wrapper = await mountSuspended(Hero);

        expect(wrapper.find("a[href^='https://wa.me']").attributes("target")).toBe("_blank");
    });

    it("tells a screen reader the WhatsApp link opens a new tab, as the eye sees nothing", async () => {
        const wrapper = await mountSuspended(Hero);

        expect(wrapper.find("a[href^='https://wa.me'] .sr-only").exists()).toBe(true);
    });
});
