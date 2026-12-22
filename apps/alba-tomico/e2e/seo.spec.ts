import { expect, test } from "@joinery/configs/playwright/utils/test";
import { t } from "./copy.ts";

const PAGES = ["/", "/contact", "/work", "/editorial", "/work/vogue-italia"];

// Read straight off the server, so these answer for the prerendered HTML a crawler gets
for (const path of PAGES) {
    test(`${path} carries its own title, description, canonical and share card`, async ({
        request,
    }) => {
        const html = await (await request.get(path)).text();

        const meta = (attribute: string, name: string) =>
            new RegExp(`<meta[^>]*${attribute}="${name}"[^>]*content="([^"]*)"`).exec(html)?.[1];

        const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
        expect(title.split(t("meta.title"))).toHaveLength(2);
        expect(meta("name", "description")).toBeTruthy();

        const canonical = /<link[^>]*rel="canonical"[^>]*href="([^"]*)"/.exec(html)?.[1];
        expect(new URL(canonical ?? "").pathname).toBe(path);

        // A share card whose image 404s renders as a bare link, so the file must be served
        const image = new URL(meta("property", "og:image") ?? "");
        expect((await request.get(`${image.pathname}${image.search}`)).ok()).toBe(true);
    });
}

test("no two pages share a description", async ({ request }) => {
    const descriptions = await Promise.all(
        PAGES.map(async (path) => {
            const html = await (await request.get(path)).text();

            return /<meta[^>]*name="description"[^>]*content="([^"]*)"/.exec(html)?.[1];
        }),
    );

    expect(new Set(descriptions).size).toBe(PAGES.length);
});
