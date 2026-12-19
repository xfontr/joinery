import { expect, test } from "@joinery/configs/playwright/utils/test";

const PAGES = [
    "/",
    "/nuestros-protagonistas/",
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
        `${path} carries a canonical at its own path and a link to the feed`,
        { tag: "@any-width" },
        async ({ request }) => {
            const document = await html(request, path);
            const canonical = /<link[^>]*rel="canonical"[^>]*href="([^"]*)"/.exec(document)?.[1];

            expect(new URL(canonical ?? "").pathname).toBe(path);
            expect(document).toMatch(
                /<link[^>]*rel="alternate"[^>]*type="application\/rss\+xml"[^>]*href="\/feed\.xml"/,
            );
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
            author: { "@id": publisher?.["@id"] },
        });
        expect(types(await graph(request, "/obra/la-web-de-dios/"))).not.toContain("Article");
    },
);

test(
    "serves the feed with every interview and prologue at its own page, each once",
    { tag: "@any-width" },
    async ({ request }) => {
        const response = await request.get("/feed.xml");
        const links = [...(await response.text()).matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)]
            .map(([, link]) => new URL(link ?? "").pathname)
            .sort();

        expect(response.headers()["content-type"]).toMatch(/rss\+xml/);
        expect(links).toEqual([
            "/entrevista/antoni-daura-i-jorba/",
            "/entrevista/sr-felipe-merino-inaraja/",
            "/prologo/antoni-canete-prologo/",
        ]);
    },
);

test(
    "serves llms.txt naming the site and linking its sections",
    { tag: "@any-width" },
    async ({ request }) => {
        const response = await request.get("/llms.txt");
        const text = await response.text();

        expect(response.ok()).toBe(true);
        expect(text).toMatch(/^# Testimonios para la Historia$/m);
        expect(text).toContain("/nuestros-protagonistas/");
    },
);

// Its paths are written in `nuxt.config.ts`, apart from the pages that own them
test("links llms.txt only to pages that answer", { tag: "@any-width" }, async ({ request }) => {
    const text = await (await request.get("/llms.txt")).text();
    const paths = [
        ...text.matchAll(/https:\/\/www\.testimoniosparalahistoria\.com(\/[^)\s]*)/g),
    ].map(([, path]) => path ?? "");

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

test("serves sitemap.xml as a sitemap", { tag: "@any-width" }, async ({ request }) => {
    const response = await request.get("/sitemap.xml");

    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain("<urlset");
});
