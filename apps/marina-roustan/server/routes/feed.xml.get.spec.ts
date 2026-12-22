import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { toInstant } from "../../shared/utils/toInstant";

interface FakePost {
    slug: string;
    title: string;
    date: string;
    description: string;
    image?: string;
}

const nitro = vi.hoisted(() => ({ posts: [] as FakePost[], header: vi.fn() }));

stubNitro();
vi.stubGlobal("toInstant", toInstant);
vi.stubGlobal("setResponseHeader", nitro.header);
vi.stubGlobal("useRuntimeConfig", () => ({ public: { site: { url: "https://marina.test" } } }));

vi.mock("@nuxt/content/server", () => {
    const query = { select: () => query, order: () => query, all: () => nitro.posts };

    return { queryCollection: () => query };
});

const handler = (await import("./feed.xml.get")).default as unknown as (
    event: unknown,
) => Promise<string>;

const items = (xml: string): string[] => xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];

beforeEach(() => {
    vi.clearAllMocks();
    nitro.posts = [
        {
            slug: "metodo-gafa",
            title: "El Método GAFA",
            date: "2020-05-24T11:35:19",
            description: "Un grupo terapéutico",
            image: "/media/2020/05/gafa.jpg",
        },
        {
            slug: "etica-psicoterapia",
            title: "Ética y deontología",
            date: "2020-05-22T10:00:00",
            description: "Un buen conocimiento de la ética",
        },
    ];
});

describe("GET /feed.xml", () => {
    it("links every post at its trailing-slash path on the site's origin", async () => {
        const feed = items(await handler({}));

        expect(feed).toHaveLength(2);
        expect(feed[0]).toContain("<link>https://marina.test/metodo-gafa/</link>");
        expect(feed[1]).toContain("<link>https://marina.test/etica-psicoterapia/</link>");
    });

    it("hands readers an absolute image address, which a relative one would break", async () => {
        const [withImage, withoutImage] = items(await handler({}));

        expect(withImage).toContain('url="https://marina.test/media/2020/05/gafa.jpg"');
        expect(withoutImage).not.toContain("<enclosure");
    });

    it("points the feed at itself, so readers keep the address they subscribed to", async () => {
        expect(await handler({})).toContain('href="https://marina.test/feed.xml"');
    });

    it("dates a post at the instant its Madrid wall-clock time names", async () => {
        const [first] = items(await handler({}));

        expect(first).toContain("<pubDate>Sun, 24 May 2020 09:35:19 GMT</pubDate>");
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
