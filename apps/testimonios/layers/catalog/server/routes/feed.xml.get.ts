import { Feed } from "feed";
import es from "~~/i18n/locales/es.json";
import { TESTIMONIO_KINDS } from "#layers/catalog/shared/constants";
import { toTestimonioSummary } from "#layers/catalog/server/mappers/testimonio";
import { readNewestEntries } from "#layers/catalog/server/services/catalogIndex";

const FEED_LENGTH = 20;

export default defineEventHandler(async (event): Promise<string> => {
    const {
        public: { site },
    } = useRuntimeConfig(event);

    const feed = new Feed({
        title: es.site.name,
        description: es.feed.description,
        id: new URL("/", site.url).href,
        link: new URL("/", site.url).href,
        language: "es",
        copyright: `© ${es.site.name}`,
        feedLinks: { rss: new URL("/feed.xml", site.url).href },
        generator: false,
    });

    const newest = await Promise.all(
        TESTIMONIO_KINDS.map(async (kind) =>
            (await readNewestEntries(event, kind, FEED_LENGTH)).map((entry) => ({ kind, entry })),
        ),
    );
    const texts = newest
        .flat()
        .filter(({ entry }) => !entry.seo?.noindex && entry.publishedAt)
        .sort((a, b) => b.entry.publishedAt!.localeCompare(a.entry.publishedAt!))
        .slice(0, FEED_LENGTH);

    for (const { kind, entry } of texts) {
        const { name, role, path } = toTestimonioSummary(entry, kind);
        const link = new URL(path, site.url).href;

        feed.addItem({
            title: name,
            id: link,
            link,
            date: new Date(entry.publishedAt!),
            description: role,
            category: [{ name: es.testimonio.kind[kind] }],
        });
    }

    setResponseHeader(event, "content-type", "application/rss+xml; charset=utf-8");

    return feed.rss2();
});

defineRouteMeta({
    openAPI: {
        tags: ["SEO"],
        summary: "The newest interviews and prologues as an RSS 2.0 feed",
    },
});
