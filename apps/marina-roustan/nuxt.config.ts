// `@nuxtjs/i18n` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

const SITE_URL = "https://marinaroustan.com";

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

    image: { provider: "ipxStatic", quality: 70 },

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
            routes: ["/", "/404.html"],
            // The shell links this before any page answers it; #592 drops it
            ignore: ["/servicios/"],
        },
        // Every other path is a file, served free and outside the Functions request quota
        cloudflare: {
            pages: { defaultRoutes: false, routes: { include: ["/api/*"], exclude: [] } },
        },
    },

    routeRules: {
        "/_ipx/**": { headers: { "cache-control": "public, max-age=86400" } },
        "/media/**": { headers: { "cache-control": "public, max-age=86400" } },
    },

    runtimeConfig: {
        public: {
            site: {
                url: SITE_URL,
            },
        },
    },
});
