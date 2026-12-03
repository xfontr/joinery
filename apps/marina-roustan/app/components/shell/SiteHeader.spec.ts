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
});
