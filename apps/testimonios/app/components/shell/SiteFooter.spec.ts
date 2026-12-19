import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import SiteFooter from "./SiteFooter.vue";

describe("site footer", () => {
    it("prints this year in the copyright, so it never goes stale after a rebuild", async () => {
        const wrapper = await mountSuspended(SiteFooter);

        expect(wrapper.text()).toContain(String(new Date().getFullYear()));
    });

    it("links each network it names, in a new tab that each link announces", async () => {
        const wrapper = await mountSuspended(SiteFooter);

        const links = wrapper.findAll("ul a").map((link) => ({
            external: link.attributes("href")?.startsWith("https://"),
            target: link.attributes("target"),
            named: Boolean(link.attributes("aria-label")),
        }));

        expect(links.length).toBeGreaterThan(0);
        expect(links.every((link) => link.external && link.target === "_blank" && link.named)).toBe(
            true,
        );
    });

    it("links the legal notice, the standard page every footer must reach", async () => {
        const wrapper = await mountSuspended(SiteFooter);

        expect(wrapper.find('a[href="/aviso-legal/"]').text()).toBe("Aviso legal");
    });
});
