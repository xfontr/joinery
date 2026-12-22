import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import SiteHeader from "./SiteHeader.vue";

describe("site header", () => {
    it("links every section of the site and the appointment page from the bar", async () => {
        const wrapper = await mountSuspended(SiteHeader);

        const hrefs = wrapper.findAll("a").map((link) => link.attributes("href"));

        expect(hrefs).toEqual(
            expect.arrayContaining(["/terapias/", "/sobre-mi/", "/publicaciones/", "/contacto/"]),
        );
    });

    it("offers this page in French, marked so it is read with French rules", async () => {
        const wrapper = await mountSuspended(SiteHeader, { route: "/terapias/" });

        const link = wrapper.find("a[hreflang='fr-FR']");

        expect([link.attributes("href"), link.attributes("lang")]).toEqual([
            "/fr/therapies/",
            "fr-FR",
        ]);
    });

    it("links the French sections once the page is in French", async () => {
        const wrapper = await mountSuspended(SiteHeader, { route: "/fr/therapies/" });

        const hrefs = wrapper.findAll("a").map((link) => link.attributes("href"));

        expect(hrefs).toEqual(
            expect.arrayContaining([
                "/fr/therapies/",
                "/fr/a-propos/",
                "/fr/publications/",
                "/fr/contact/",
                "/terapias/",
            ]),
        );
    });

    it("opens a full-screen menu on phones with home, the sections and the phone", async () => {
        const wrapper = await mountSuspended(SiteHeader, { attachTo: document.body });
        const toggle = wrapper.find("button[aria-expanded]");

        await toggle.trigger("click");

        const menu = document.getElementById(toggle.attributes("aria-controls") ?? "");
        const links = [...(menu?.querySelectorAll("a") ?? [])];
        expect([
            toggle.attributes("aria-expanded"),
            links.map((link) => link.getAttribute("href")),
        ]).toEqual([
            "true",
            [
                "/",
                "/",
                "/terapias/",
                "/sobre-mi/",
                "/publicaciones/",
                "/contacto/",
                "tel:+34696444088",
                "/fr/",
            ],
        ]);
        wrapper.unmount();
    });

    it("closes the menu from its close button", async () => {
        const wrapper = await mountSuspended(SiteHeader, { attachTo: document.body });
        const toggle = wrapper.find("button[aria-expanded]");

        await toggle.trigger("click");
        const menu = document.getElementById(toggle.attributes("aria-controls") ?? "");

        const close = [...(menu?.querySelectorAll("button") ?? [])].find(
            (button) => button.textContent?.trim() === "Cerrar",
        );

        close?.click();
        await nextTick();

        expect(toggle.attributes("aria-expanded")).toBe("false");
        wrapper.unmount();
    });
});
