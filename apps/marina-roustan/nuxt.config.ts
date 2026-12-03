import { readdirSync } from "node:fs";
import { basename, resolve } from "node:path";

const SITE_URL = "https://marinaroustan.com";

// Each file's name is its `slug`, and nothing links every post yet, so the crawler can't find them
const CONTENT_ROUTES = ["posts", "pages"].flatMap((dir) =>
    readdirSync(resolve(import.meta.dirname, "content", dir))
        .filter((file) => file.endsWith(".md"))
        .map((file) => `/${basename(file, ".md")}/`),
);

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: ["@nuxt/ui", "@nuxt/fonts", "@nuxt/content"],

    content: {
        // `better-sqlite3` needs an install script, and CI installs with scripts off
        experimental: { sqliteConnector: "native" },
    },

    devtools: false,

    // `@nuxt/schema` 4.6 resolves an unset host to `{}`, which `nuxt dev` then crashes on
    devServer: { host: "localhost" },

    app: {
        head: {
            htmlAttrs: { lang: "es" },
            title: "Marina Roustan",
        },
    },

    typescript: {
        typeCheck: "build",
    },

    $production: {
        hooks: {
            "pages:extend": (pages) => {
                for (let index = pages.length - 1; index >= 0; index--) {
                    if (pages[index]?.path.startsWith("/lab")) pages.splice(index, 1);
                }
            },
        },
    },

    // Cloudflare Pages serves only files, so every route is prerendered
    nitro: {
        prerender: {
            failOnError: true,
            routes: CONTENT_ROUTES,
        },
    },

    runtimeConfig: {
        public: {
            site: {
                url: SITE_URL,
            },
        },
    },
});
