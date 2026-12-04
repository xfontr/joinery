import { readdirSync } from "node:fs";
import { basename, resolve } from "node:path";

// `@nuxtjs/i18n` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

const SITE_URL = "https://marinaroustan.com";

// Each file's name is its `slug`, and nothing links every post yet, so the crawler can't find them
const CONTENT_ROUTES = ["posts", "pages"].flatMap((dir) =>
    readdirSync(resolve(import.meta.dirname, "content", dir))
        .filter((file) => file.endsWith(".md"))
        .map((file) => `/${basename(file, ".md")}/`),
);

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: [
        "@nuxtjs/i18n",
        "@nuxt/ui",
        "@nuxt/fonts",
        "@nuxt/image",
        "@nuxt/content",
        "@joinery/nuxt",
    ],

    joinery: {
        errorHead: true,
        performance: true,
        security: true,
    },

    i18n: {
        locales: [{ code: "es", language: "es-ES", file: "es.json" }],
        defaultLocale: "es",
        strategy: "no_prefix",
        detectBrowserLanguage: false,
        trailingSlash: true,
    },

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

    // Every page is prerendered; on Cloudflare Pages only `/api/*` reaches the Function
    nitro: {
        prerender: {
            failOnError: true,
            crawlLinks: true,
            // Cloudflare Pages answers a missing file with this one, at status 404
            routes: ["/", "/404.html", ...CONTENT_ROUTES],
            // The shell links these before any page answers them; #587 and #592 drop theirs
            ignore: ["/sobre-mi/", "/publicaciones/", "/servicios/"],
        },
        // Every other path is a file, served free and outside the Functions request quota
        cloudflare: {
            pages: { defaultRoutes: false, routes: { include: ["/api/*"], exclude: [] } },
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
