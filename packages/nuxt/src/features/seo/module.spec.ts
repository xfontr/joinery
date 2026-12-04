import type { Nuxt } from "@nuxt/schema";
import { describe, expect, it } from "vitest";
import seo, { type SeoOptions } from "./module";

const installed = (options: SeoOptions) =>
    Object.keys(seo.dependencies(options)).map(
        (path) => path.split("/node_modules/").at(-1)?.split("/dist/")[0],
    );

const robotsDefaults = (options: SeoOptions) =>
    Object.entries(seo.dependencies(options)).find(([path]) => path.includes("robots"))?.[1]
        .defaults;

describe("the seo feature", () => {
    it("installs robots and seo-utils always, the rest only when asked", () => {
        expect(installed({})).toEqual(["@nuxtjs/robots", "nuxt-seo-utils"]);
        expect(installed({ sitemap: true, schemaOrg: true })).toEqual([
            "@nuxtjs/robots",
            "@nuxtjs/sitemap",
            "nuxt-schema-org",
            "nuxt-seo-utils",
        ]);
    });

    it("installs from this package, which an app that never lists the modules relies on", () => {
        for (const path of Object.keys(seo.dependencies({}))) expect(path).toMatch(/^\//);
    });

    it("disallows the model-training crawlers only for an app that blocks them", () => {
        expect(robotsDefaults({ aiCrawlers: "block" })).toMatchObject({
            groups: [
                {
                    userAgent: expect.arrayContaining(["GPTBot", "ClaudeBot"]) as string[],
                    disallow: ["/"],
                },
            ],
        });
        expect(robotsDefaults({})).toMatchObject({ groups: [] });
    });

    it("gives robots its defaults beneath the app's config, never over it", () => {
        expect(robotsDefaults({})).not.toHaveProperty("overrides");
        expect(Object.values(seo.dependencies({}))).not.toContainEqual(
            expect.objectContaining({ overrides: expect.anything() as unknown }),
        );
    });

    it("keeps the separator an app chose for its titles", () => {
        const nuxt = { options: { site: { separator: "|" } } } as unknown as Nuxt;

        seo.setup({}, nuxt);

        expect((nuxt.options as unknown as { site: object }).site).toEqual({ separator: "|" });
    });

    it("separates titles with a dash for an app that chose nothing", () => {
        const nuxt = { options: {} } as unknown as Nuxt;

        seo.setup({}, nuxt);

        expect((nuxt.options as unknown as { site: object }).site).toEqual({ separator: "-" });
    });
});
