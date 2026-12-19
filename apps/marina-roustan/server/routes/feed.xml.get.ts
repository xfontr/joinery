import { queryCollection } from "@nuxt/content/server";
import { Feed } from "feed";
import es from "../../i18n/locales/es.json";
import { SITE_NAME } from "../../shared/constants";

export default defineEventHandler(async (event): Promise<string> => {
    const {
        public: { site },
    } = useRuntimeConfig(event);

    const feed = new Feed({
        title: SITE_NAME,
        description: es.feed.description,
        id: new URL("/", site.url).href,
        link: new URL("/publicaciones/", site.url).href,
        language: "es",
        copyright: `© ${SITE_NAME}`,
        feedLinks: { rss: new URL("/feed.xml", site.url).href },
        generator: false,
    });

    const posts = await queryCollection(event, "posts")
        .select("slug", "title", "date", "description", "image")
        .order("date", "DESC")
        .all();

    for (const { slug, title, date, description, image } of posts) {
        const link = new URL(`/${slug}/`, site.url).href;
        feed.addItem({
            title,
            id: link,
            link,
            date: toInstant(date),
            description,
            image: image ? new URL(image, site.url).href : undefined,
        });
    }

    setResponseHeader(event, "content-type", "application/rss+xml; charset=utf-8");

    return feed.rss2();
});
