import { fakeEntry } from "@joinery/content/testing";
import type { Entry } from "@joinery/content";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";

const nitro = vi.hoisted(() => ({
    newest: {} as Record<string, Entry[]>,
    header: vi.fn(),
}));

stubNitro();
vi.stubGlobal("setResponseHeader", nitro.header);
vi.stubGlobal("useRuntimeConfig", () => ({
    public: { site: { url: "https://testimonios.test" } },
}));

vi.mock("#layers/catalog/server/services/catalogIndex", () => ({
    readNewestEntries: (_event: unknown, kind: string, count: number) =>
        Promise.resolve((nitro.newest[kind] ?? []).slice(0, count)),
}));

const handler = (await import("./feed.xml.get")).default as unknown as (
    event: unknown,
) => Promise<string>;

const items = (xml: string): string[] => xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];

const links = (xml: string): string[] =>
    items(xml).map((item) => /<link>([^<]*)<\/link>/.exec(item)?.[1] ?? "");

const dated = (slug: string, day: number): Entry =>
    fakeEntry({ slug, publishedAt: `2024-03-${String(day).padStart(2, "0")}T10:00:00Z` });

beforeEach(() => {
    vi.clearAllMocks();
    nitro.newest = { entrevista: [], prologo: [] };
});

describe("GET /feed.xml", () => {
    it("carries the twenty newest of interviews and prologues together, newest first", async () => {
        nitro.newest = {
            entrevista: Array.from({ length: 20 }, (_, index) => dated(`e${index}`, 28 - index)),
            prologo: [dated("p-newest", 29), dated("p-old", 1)],
        };

        const feed = links(await handler({}));

        expect(feed).toHaveLength(20);
        expect(feed[0]).toBe("https://testimonios.test/prologo/p-newest/");
        expect(feed[1]).toBe("https://testimonios.test/entrevista/e0/");
        expect(feed).not.toContain("https://testimonios.test/prologo/p-old/");
    });

    it("links each text at its old permalink on the site's origin", async () => {
        nitro.newest.entrevista = [dated("antoni-daura-i-jorba", 1)];

        expect(links(await handler({}))).toEqual([
            "https://testimonios.test/entrevista/antoni-daura-i-jorba/",
        ]);
    });

    it("leaves out a text WordPress marks noindex or never dated", async () => {
        nitro.newest.entrevista = [
            fakeEntry({ slug: "borrador", seo: { noindex: true } }),
            fakeEntry({ slug: "sin-fecha", publishedAt: undefined }),
        ];

        expect(items(await handler({}))).toEqual([]);
    });

    it("points the feed at itself, so readers keep the address they subscribed to", async () => {
        expect(await handler({})).toContain('href="https://testimonios.test/feed.xml"');
    });

    it("serves RSS, so readers recognise the feed", async () => {
        await handler({});

        expect(nitro.header).toHaveBeenCalledWith(
            {},
            "content-type",
            "application/rss+xml; charset=utf-8",
        );
    });
});
