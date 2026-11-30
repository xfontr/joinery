// `@nuxtjs/i18n` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: [
        "@nuxtjs/i18n",
        "@nuxt/ui",
        "@nuxt/fonts",
        "@nuxt/image",
        "@joinery/content/nuxt",
        "@nuxtjs/robots",
        "@nuxtjs/sitemap",
        "nuxt-seo-utils",
    ],

    devtools: false,

    experimental: { viewTransition: true },

    // `@nuxt/schema` 4.6 resolves an unset host to `{}`, which `nuxt dev` then crashes on
    devServer: { host: "localhost" },

    app: {
        head: {
            htmlAttrs: { lang: "en" },
            title: "Alba Tomico",
        },
    },

    typescript: {
        typeCheck: "build",
    },

    // `NUXT_SITE_ENV` overrides `env`, and anything but `production` is served `noindex`
    site: {
        url: "https://albatomico.com",
        name: "Alba Tomico",
        env: "preview",
        separator: "-",
    },

    robots: {
        header: false,
        // Crawlers that train models on the photos rather than send visitors; search engines stay open
        groups: [
            {
                userAgent: [
                    "GPTBot",
                    "CCBot",
                    "Google-Extended",
                    "ClaudeBot",
                    "Bytespider",
                    "meta-externalagent",
                    "Applebot-Extended",
                ],
                disallow: ["/"],
            },
        ],
    },

    i18n: {
        locales: [{ code: "en", language: "en-US", file: "en.json" }],
        defaultLocale: "en",
        strategy: "no_prefix",
        detectBrowserLanguage: false,
    },

    content: {
        vendor: {
            name: "imagekit",
            baseURL: "https://api.imagekit.io/v1",
            options: { privateKey: "" },
        },
    },

    image: {
        provider: "photo",
        providers: {
            // A photo's `src` is already the file's full ImageKit URL, so the provider only adds `tr`
            photo: {
                provider: "~~/layers/genres/app/providers/photo.ts",
                options: { baseURL: "" },
            },
        },
        // Without it the account's default applies, which encodes the same bytes as 80
        quality: 90,
        // The `--breakpoint-*` tokens in layers/design/app/assets/main.css, plus the narrowest
        // baseline width, since an unkeyed `sizes` entry is cut for a 1 px screen
        screens: { xs: 390, phone: 481, wide: 500, tablet: 769, laptop: 1025, desktop: 1281 },
    },

    runtimeConfig: {
        public: {
            contact: {
                email: "albagtomico@gmail.com",
                instagram: "https://www.instagram.com/albatomico/",
            },
        },
    },
});
