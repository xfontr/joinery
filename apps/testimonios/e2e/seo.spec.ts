import { expect, test } from "@joinery/configs/playwright/utils/test";

const PAGES = [
    "/",
    "/nuestros-protagonistas/",
    "/libros/",
    "/prologos/",
    "/reconocimientos/",
    "/contacto/",
    "/entrevista/antoni-daura-i-jorba/",
    "/prologo/antoni-canete-prologo/",
    "/obra/la-web-de-dios/",
    "/crisi-i-perspectiva/",
    "/aviso-legal/",
];

// Read off the HTML a crawler gets, so no browser is involved
const html = async (
    request: { get: (path: string) => Promise<{ text: () => Promise<string> }> },
    path: string,
) => (await request.get(path)).text();

const graph = async (
    request: Parameters<typeof html>[0],
    path: string,
): Promise<Record<string, unknown>[]> => {
    const document = await html(request, path);
    const json = /<script[^>]*application\/ld\+json[^>]*>([^<]*)<\/script>/.exec(document)?.[1];

    return (JSON.parse(json ?? "{}") as { "@graph": Record<string, unknown>[] })["@graph"];
};

const types = (nodes: Record<string, unknown>[]): string[] =>
    nodes.flatMap((node) => [node["@type"]].flat() as string[]);

for (const path of PAGES) {
    test(
        `${path} carries a canonical at its own path, which a crawler would otherwise guess`,
        { tag: "@any-width" },
        async ({ request }) => {
            const document = await html(request, path);
            const canonical = /<link[^>]*rel="canonical"[^>]*href="([^"]*)"/.exec(document)?.[1];

            expect(new URL(canonical ?? "").pathname).toBe(path);
        },
    );
}

test(
    "describes every page as the publisher's website in structured data that parses",
    { tag: "@any-width" },
    async ({ request }) => {
        for (const path of PAGES) {
            expect(types(await graph(request, path)), path).toEqual(
                expect.arrayContaining(["Organization", "WebSite", "WebPage"]),
            );
        }
    },
);

test(
    "describes an interview as an Article headed by its protagonist, by the house",
    { tag: "@any-width" },
    async ({ request }) => {
        const nodes = await graph(request, "/entrevista/antoni-daura-i-jorba/");
        const article = nodes.find((node) => [node["@type"]].flat().includes("Article"));
        const publisher = nodes.find((node) => node["@type"] === "Organization");

        expect(article).toMatchObject({
            headline: "Antoni Daura i Jorba",
            datePublished: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
            author: { "@id": publisher?.["@id"] },
        });
        expect(types(await graph(request, "/obra/la-web-de-dios/"))).not.toContain("Article");
    },
);

// Its paths are written in `nuxt.config.ts`, apart from the pages that own them
test("links llms.txt only to pages that answer", { tag: "@any-width" }, async ({ request }) => {
    const response = await request.get("/llms.txt");
    const text = await response.text();

    const paths = [
        ...text.matchAll(/https:\/\/www\.testimoniosparalahistoria\.com(\/[^)\s]*)/g),
    ].map(([, path]) => path ?? "");

    expect(response.ok()).toBe(true);
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) expect((await request.get(path)).status(), path).toBe(200);
});

test(
    "serves robots.txt, which keeps crawlers out of a build that isn't production",
    { tag: "@any-width" },
    async ({ request }) => {
        const response = await request.get("/robots.txt");

        expect(response.ok()).toBe(true);
        expect(await response.text()).toMatch(/^Disallow: \/$/m);
    },
);

// A build without WordPress prerenders no interview, so only the app's own pages can be listed
test(
    "lists the site's pages in the sitemap at the production origin, and no lab page",
    { tag: "@any-width" },
    async ({ request }) => {
        const response = await request.get("/sitemap.xml");
        const sitemap = await response.text();

        expect(response.ok()).toBe(true);
        expect(sitemap).toContain(
            "<loc>https://www.testimoniosparalahistoria.com/nuestros-protagonistas/</loc>",
        );
        expect(sitemap).not.toContain("/lab");
    },
);
