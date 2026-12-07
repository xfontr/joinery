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
        "nuxt-llms",
    ],

    joinery: {
        seo: { aiCrawlers: "block", sitemap: true, schemaOrg: true },
        head: true,
        errorHead: true,
        performance: true,
        security: true,
    },

    i18n: {
        locales: [
            { code: "es", language: "es-ES", name: "Español", file: "es.json" },
            { code: "fr", language: "fr-FR", name: "Français", file: "fr.json" },
        ],
        defaultLocale: "es",
        baseUrl: SITE_URL,
        strategy: "prefix_except_default",
        customRoutes: "meta",
        // Runs on the first load only, so a visitor who then picks Spanish stays there
        detectBrowserLanguage: { useCookie: false, redirectOn: "root" },
        trailingSlash: true,
    },

    content: {
        // `better-sqlite3` needs an install script, and CI installs with scripts off
        experimental: { sqliteConnector: "native" },
    },

    image: { provider: "ipxStatic", quality: 70 },

    // `@nuxt/image` 2.2 mounts no `/_ipx` route in dev for `ipxStatic`, so every image 404s
    $development: { image: { provider: "ipx" } },

    devtools: false,

    // `@nuxt/schema` 4.6 resolves an unset host to `{}`, which `nuxt dev` then crashes on
    devServer: { host: "localhost" },

    app: {
        head: {
            title: "Marina Roustan",
            titleTemplate: "%s",
            link: [
                { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
                { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
                { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
                { rel: "manifest", href: "/site.webmanifest" },
            ],
            meta: [{ name: "theme-color", content: "#152934" }],
        },
    },

    typescript: {
        typeCheck: "build",
    },

    // `NUXT_SITE_ENV` overrides `env`, and anything but `production` is served `noindex`
    site: {
        url: SITE_URL,
        name: "Marina Roustan",
        trailingSlash: true,
        env: "preview",
    },

    routeRules: {
        "/lab/**": { robots: false },
        "/lab2/**": { robots: false },
        "/_ipx/**": { headers: { "cache-control": "public, max-age=86400" } },
        "/media/**": { headers: { "cache-control": "public, max-age=86400" } },
    },

    sitemap: {
        // One sitemap with hreflang alternates, rather than one per language behind an index
        sitemaps: false,
        exclude: ["/lab/**", "/lab2/**", "/fr/lab/**", "/fr/lab2/**", "/404.html"],
    },

    schemaOrg: {
        identity: {
            type: "Person",
            name: "Marina Roustan",
            description: "Psicóloga clínica en Barcelona. Colegiada 7538 COPC.",
            image: "/media/2022/04/marina-roustan-psicologa-barcelona.png",
        },
    },

    llms: {
        domain: SITE_URL,
        title: "Marina Roustan",
        description:
            "Psicóloga clínica en Barcelona: terapia individual, de pareja y de grupo, psicología forense y ayuda a quien vive un cáncer.",
        sections: [
            {
                title: "Secciones",
                links: [
                    {
                        title: "Terapias",
                        description: "En qué puede ayudar la terapia y cómo trabaja la consulta",
                        href: `${SITE_URL}/terapias/`,
                    },
                    {
                        title: "Sobre mí",
                        description: "Formación, trayectoria y publicaciones",
                        href: `${SITE_URL}/sobre-mi/`,
                    },
                    {
                        title: "Publicaciones",
                        description: "Artículos sobre terapia, cáncer, familia y ética",
                        href: `${SITE_URL}/publicaciones/`,
                    },
                    {
                        title: "Contacto",
                        description: "Pedir cita o escribir a la consulta",
                        href: `${SITE_URL}/contacto/`,
                    },
                ],
            },
        ],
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
            routes: ["/", "/404.html", "/feed.xml", "/llms.txt", "/robots.txt", "/sitemap.xml"],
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
