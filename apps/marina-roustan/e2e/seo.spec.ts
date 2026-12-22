import { expect, test } from "@joinery/configs/playwright/utils/test";

const PAGES = [
    "/",
    "/terapias/",
    "/sobre-mi/",
    "/contacto/",
    "/publicaciones/",
    "/metodo-gafa/",
    "/fr/",
    "/fr/therapies/",
];

// Read off the prerendered HTML a crawler gets, so no browser is involved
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
        `${path} carries a canonical at its own path, a description and a share card`,
        { tag: "@any-width" },
        async ({ request }) => {
            const document = await html(request, path);

            const content = (attribute: string, name: string) =>
                new RegExp(`<meta[^>]*${attribute}="${name}"[^>]*content="([^"]*)"`).exec(
                    document,
                )?.[1];

            const canonical = /<link[^>]*rel="canonical"[^>]*href="([^"]*)"/.exec(document)?.[1];

            expect(new URL(canonical ?? "").pathname).toBe(path);
            expect(content("name", "description")).toBeTruthy();
            expect(content("property", "og:url")).toBe(canonical);
            expect(content("property", "og:image")).toMatch(/^https:\/\/.+\.(?:png|jpg)$/);
        },
    );
}

test(
    "signs a post's title once, since its seoTitle already names the site",
    { tag: "@any-width" },
    async ({ request }) => {
        const title = /<title>([^<]*)<\/title>/.exec(await html(request, "/metodo-gafa/"))?.[1];

        expect(title).toBe("El Método GAFA - Psicóloga Dra. Marina Roustan (Barcelona)");
    },
);

test(
    "describes every page as Marina's practice and website in structured data",
    { tag: "@any-width" },
    async ({ request }) => {
        for (const path of PAGES) {
            expect(types(await graph(request, path))).toEqual(
                expect.arrayContaining(["Person", "ProfessionalService", "WebSite", "WebPage"]),
            );
        }
    },
);

test(
    "describes a post as a BlogPosting with its dates and her as the author",
    { tag: "@any-width" },
    async ({ request }) => {
        const nodes = await graph(request, "/metodo-gafa/");
        const post = nodes.find((node) => [node["@type"]].flat().includes("BlogPosting"));
        const person = nodes.find((node) => node["@type"] === "Person");

        expect(post).toMatchObject({
            headline: "El Método GAFA",
            datePublished: expect.stringMatching(/^2020-05-24/),
            dateModified: expect.stringMatching(/^2020-05-24/),
            author: { "@id": person?.["@id"] },
        });
        expect(types(await graph(request, "/terapias/"))).not.toContain("BlogPosting");
    },
);

test(
    "serves the feed with every post, newest first, each at its own page",
    { tag: "@any-width" },
    async ({ request }) => {
        const response = await request.get("/feed.xml");
        const feed = await response.text();

        const links = [...feed.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map(
            ([, link]) => new URL(link ?? "").pathname,
        );

        expect(response.headers()["content-type"]).toMatch(/xml/);
        expect(links).toHaveLength(11);
        expect(links[0]).toBe("/deontologia-psicologia-forense/");
        expect(new Set(links).size).toBe(11);
    },
);

test(
    "serves llms.txt naming the site and linking its sections",
    { tag: "@any-width" },
    async ({ request }) => {
        const response = await request.get("/llms.txt");
        const text = await response.text();

        expect(response.ok()).toBe(true);
        expect(text).toMatch(/^# Marina Roustan$/m);
        expect(text).toContain("/terapias/");
        expect(text).toContain("/publicaciones/");
    },
);

// Its paths are written in `nuxt.config.ts`, apart from the pages that own them
test("links llms.txt only to pages that answer", { tag: "@any-width" }, async ({ request }) => {
    const text = await (await request.get("/llms.txt")).text();

    const paths = [...text.matchAll(/https:\/\/marinaroustan\.com(\/[^)\s]*)/g)].map(
        ([, path]) => path ?? "",
    );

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

test(
    "points crawlers from each language's page to the other's, at absolute URLs",
    { tag: "@any-width" },
    async ({ request }) => {
        const document = await html(request, "/terapias/");

        const alternate = (lang: string) =>
            new RegExp(`<link[^>]*rel="alternate"[^>]*href="([^"]*)"[^>]*hreflang="${lang}"`).exec(
                document,
            )?.[1];

        expect(
            [alternate("es"), alternate("fr")].map((href) => new URL(href ?? "").pathname),
        ).toEqual(["/terapias/", "/fr/therapies/"]);
    },
);

test("serves sitemap.xml as a sitemap", { tag: "@any-width" }, async ({ request }) => {
    const response = await request.get("/sitemap.xml");

    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain("<urlset");
});
