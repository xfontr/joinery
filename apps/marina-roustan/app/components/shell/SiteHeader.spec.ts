import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import SiteHeader from "./SiteHeader.vue";

describe("site header", () => {
    it("links every section of the site and the appointment page from the bar", async () => {
        const wrapper = await mountSuspended(SiteHeader);

        const hrefs = wrapper.findAll("a").map((link) => link.attributes("href"));

        expect(hrefs).toEqual(
            expect.arrayContaining(["/terapias/", "/sobre-mi/", "/publicaciones/", "/contacto/"]),
        );
    });

    it("offers this page in English, marked so it is read with English rules", async () => {
        const wrapper = await mountSuspended(SiteHeader, { route: "/terapias/" });

        const link = wrapper.find("a[hreflang='en']");

        expect([link.attributes("href"), link.attributes("lang")]).toEqual([
            "/en/therapies/",
            "en",
        ]);
    });

    it("links the English sections once the page is in English", async () => {
        const wrapper = await mountSuspended(SiteHeader, { route: "/en/therapies/" });

        const hrefs = wrapper.findAll("a").map((link) => link.attributes("href"));

        expect(hrefs).toEqual(
            expect.arrayContaining([
                "/en/therapies/",
                "/en/about/",
                "/en/publications/",
                "/en/contact/",
                "/terapias/",
            ]),
        );
    });

    it("opens a menu on phones that holds the sections and the phone number", async () => {
        const wrapper = await mountSuspended(SiteHeader);
        const toggle = wrapper.find("button[aria-expanded]");

        await toggle.trigger("click");

        const menu = wrapper.find(`#${toggle.attributes("aria-controls")}`);
        expect([
            toggle.attributes("aria-expanded"),
            menu.isVisible(),
            menu.findAll("a").map((link) => link.attributes("href")),
        ]).toEqual([
            "true",
            true,
            ["/terapias/", "/sobre-mi/", "/publicaciones/", "tel:+34696444088", "/en/"],
        ]);
    });

    it("closes the menu on Escape and hands focus back to its toggle", async () => {
        const wrapper = await mountSuspended(SiteHeader, { attachTo: document.body });
        const toggle = wrapper.find("button[aria-expanded]");

        await toggle.trigger("click");
        await wrapper.find("header").trigger("keydown", { key: "Escape" });

        expect([toggle.attributes("aria-expanded"), document.activeElement]).toEqual([
            "false",
            toggle.element,
        ]);
        wrapper.unmount();
    });
});
