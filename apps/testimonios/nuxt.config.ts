// `@nuxtjs/i18n` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: ["@nuxtjs/i18n", "@joinery/content/nuxt", "@joinery/nuxt"],

    joinery: {
        env: ["NUXT_CONTENT_VENDOR_BASE_URL"],
        seo: { aiCrawlers: "block", sitemap: true },
        errorHead: true,
        performance: true,
        security: true,
        serverErrors: true,
    },

    devtools: false,

    // `@nuxt/schema` 4.6 resolves an unset host to `{}`, which `nuxt dev` then crashes on
    devServer: { host: "localhost" },

    app: {
        head: {
            link: [
                { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
                { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
                { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
                { rel: "manifest", href: "/site.webmanifest" },
            ],
            meta: [{ name: "theme-color", content: "#16130f" }],
        },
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

    typescript: {
        typeCheck: "build",
    },

    // Every page is a folder's `index.html`, so a link without the slash costs a redirect
    experimental: {
        defaults: { nuxtLink: { trailingSlash: "append" } },
    },

    // `NUXT_SITE_ENV` overrides `env`, and anything but `production` is served `noindex`
    site: {
        url: "https://www.testimoniosparalahistoria.com",
        name: "Testimonios para la Historia",
        trailingSlash: true,
        env: "preview",
    },

    content: {
        vendor: {
            name: "wordpress",
            baseURL: "",
        },
    },

    // Every page is prerendered; on Cloudflare Pages only `/api/*` reaches the Function
    nitro: {
        prerender: {
            failOnError: true,
            crawlLinks: true,
            // Cloudflare Pages answers a missing file with this one, at status 404
            routes: ["/", "/404.html", "/robots.txt", "/sitemap.xml"],
        },
        // Every other path is a file, served free and outside the Functions request quota
        cloudflare: {
            pages: {
                defaultRoutes: false,
                // The prerender alone reads content; a reader's navigation reads `_payload.json`
                routes: {
                    include: ["/api/*"],
                    exclude: [
                        "/api/testimonios/*",
                        "/api/obras",
                        "/api/obras/*",
                        "/api/cartas",
                        "/api/libros",
                        "/api/volumenes",
                        "/api/volumenes/*",
                        "/api/pages/*",
                    ],
                },
            },
        },
    },

    i18n: {
        locales: [{ code: "es", language: "es-ES", file: "es.json" }],
        defaultLocale: "es",
        strategy: "no_prefix",
        detectBrowserLanguage: false,
    },
});
