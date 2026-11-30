import { GENRES } from "../genres/shared/constants";

export default defineNuxtConfig({
    nitro: {
        prerender: {
            // The menu's links render in the browser only, so the crawl starts from every genre
            routes: [
                "/",
                "/contact",
                ...GENRES.map((genre) => `/${genre}`),
                "/robots.txt",
                // Written once every page is rendered, from the pages that came out indexable
                "/sitemap.xml",
            ],
            crawlLinks: true,
            failOnError: true,
        },
    },
});
