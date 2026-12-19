import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import SiteFooter from "./SiteFooter.vue";

describe("site footer", () => {
    it("opens the map and WhatsApp in a new tab, and leaves the phone and mail links in place", async () => {
        const wrapper = await mountSuspended(SiteFooter);

        const target = (prefix: string) =>
            wrapper.find(`a[href^='${prefix}']`).attributes("target");

        expect([
            target("https://www.google.com/maps"),
            target("https://wa.me"),
            target("tel:"),
            target("mailto:"),
        ]).toEqual(["_blank", "_blank", undefined, undefined]);
    });

    it("dates the copyright with the year it is built in", async () => {
        const wrapper = await mountSuspended(SiteFooter);

        expect(wrapper.text()).toContain(String(new Date().getFullYear()));
    });

    it("links both legal pages, which the law asks every page to reach", async () => {
        const wrapper = await mountSuspended(SiteFooter);

        expect(
            ["/aviso-legal/", "/privacidad/"].map((href) =>
                wrapper.find(`a[href='${href}']`).exists(),
            ),
        ).toEqual([true, true]);
    });

    it("links the French legal pages from a French page", async () => {
        const wrapper = await mountSuspended(SiteFooter, { route: "/fr/" });

        expect(
            ["/fr/mentions-legales/", "/fr/confidentialite/"].map((href) =>
                wrapper.find(`a[href='${href}']`).exists(),
            ),
        ).toEqual([true, true]);
    });
});
