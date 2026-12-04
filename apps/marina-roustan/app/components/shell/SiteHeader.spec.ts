import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import SiteHeader from "./SiteHeader.vue";

describe("site header", () => {
    it("links every section of the site and the appointment page from the bar", async () => {
        const wrapper = await mountSuspended(SiteHeader);

        const hrefs = wrapper.findAll("a").map((link) => link.attributes("href"));

        expect(hrefs).toEqual(
            expect.arrayContaining(["/terapias/", "/sobre-mi/", "/publicaciones/", "/contacto/"]),
        );
    });

    it("opens a menu on phones that holds the sections and the phone number", async () => {
        const wrapper = await mountSuspended(SiteHeader);
        const toggle = wrapper.find("button[aria-expanded]");

        await toggle.trigger("click");
        await flushPromises();

        const hrefs = () =>
            [...document.body.querySelectorAll("[role=dialog] a")].map((link) =>
                link.getAttribute("href"),
            );
        expect(toggle.attributes("aria-expanded")).toBe("true");
        await vi.waitFor(() => expect(hrefs()).not.toEqual([]));
        expect(hrefs()).toEqual(
            expect.arrayContaining([
                "/terapias/",
                "/sobre-mi/",
                "/publicaciones/",
                "tel:+34696444088",
            ]),
        );
        wrapper.unmount();
    });
});
