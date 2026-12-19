import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Band from "./Band.vue";

const ContactForm = { name: "ContactForm", props: ["level"], template: "<form />" };

const mount = (level?: 1 | 2) =>
    mountSuspended(Band, { props: level ? { level } : {}, global: { stubs: { ContactForm } } });

describe("contact band", () => {
    it("sits on a night surface, so its muted copy and field edges take the night roles", async () => {
        const wrapper = await mount();

        expect(wrapper.find("section").attributes("data-dark")).toBeDefined();
    });

    it("ranks the form's success heading under the band's, so the outline never skips a level", async () => {
        const closing = await mount();
        const page = await mount(1);

        expect(closing.find("h2").exists()).toBe(true);
        expect(closing.findComponent(ContactForm).props("level")).toBe(3);
        expect(page.find("h1").exists()).toBe(true);
        expect(page.findComponent(ContactForm).props("level")).toBe(2);
    });

    it("lets a reader call or write straight away, beside the form", async () => {
        const wrapper = await mount();
        const { site } = useAppConfig();

        expect(wrapper.find(`a[href='${site.contact.phoneHref}']`).exists()).toBe(true);
        expect(wrapper.find(`a[href='mailto:${site.contact.email}']`).exists()).toBe(true);
    });
});
