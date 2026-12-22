import es from "./i18n/locales/es.json";

// `@nuxtjs/i18n` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

const SITE_URL = "https://www.testimoniosparalahistoria.com";

// The paths of the pages `nav` names; `e2e/seo.spec.ts` fails once one stops answering
const LLMS_PAGES = {
    protagonists: "/nuestros-protagonistas/",
    books: "/libros/",
    prologues: "/prologos/",
    recognitions: "/reconocimientos/",
    contact: "/contacto/",
} as const;

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: ["@nuxtjs/i18n", "@joinery/content/nuxt", "@joinery/nuxt", "nuxt-llms"],

    joinery: {
        seo: { aiCrawlers: "block", sitemap: true, schemaOrg: true },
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

    experimental: {
        defaults: {
            nuxtLink: {
                // Every page is a folder's `index.html`, so a link without the slash costs a redirect
                trailingSlash: "append",
                // The indexes show thousands of links, and each visible one would fetch an interview's payload
                prefetchOn: { visibility: false, interaction: true },
            },
        },
    },

    // `NUXT_SITE_ENV` overrides `env`, and anything but `production` is served `noindex`
    site: {
        url: SITE_URL,
        name: es.site.name,
        trailingSlash: true,
        env: "preview",
    },

    schemaOrg: {
        identity: {
            type: "Organization",
            name: es.site.name,
            description: es.home.description,
            logo: "/android-chrome-512x512.png",
        },
    },

    llms: {
        domain: SITE_URL,
        title: es.site.name,
        description: es.llms.description,
        sections: [
            {
                title: es.llms.sections,
                links: Object.entries(LLMS_PAGES).map(([key, path]) => ({
                    title: es.nav[key as keyof typeof LLMS_PAGES],
                    description: es.llms[key as keyof typeof LLMS_PAGES],
                    href: `${SITE_URL}${path}`,
                })),
            },
        ],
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
            routes: ["/", "/404.html", "/llms.txt", "/robots.txt", "/sitemap.xml"],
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

    runtimeConfig: {
        public: {
            site: {
                url: SITE_URL,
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
