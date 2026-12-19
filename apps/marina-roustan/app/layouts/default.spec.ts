import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it, vi } from "vitest";
import Layout from "./default.vue";

mockNuxtImport("useSiteConfig", () => () => ({ url: "https://preview.test" }));

describe("default layout", () => {
    it("points each language's alternate at the origin that serves the page, not production", async () => {
        await mountSuspended(Layout, {
            route: "/terapias/",
            global: { stubs: { ShellSiteHeader: true, ShellSiteFooter: true } },
        });

        const hrefs = () =>
            [...document.head.querySelectorAll("link[rel='alternate'][hreflang]")].map((link) =>
                link.getAttribute("href"),
            );

        await vi.waitFor(() => expect(hrefs()).toContain("https://preview.test/fr/therapies/"));
        expect(hrefs().every((href) => href?.startsWith("https://preview.test/"))).toBe(true);
    });
});
