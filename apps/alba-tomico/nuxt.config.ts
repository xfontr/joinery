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
        "@joinery/nuxt",
    ],

    joinery: {
        seo: { aiCrawlers: "block", sitemap: true },
        errorHead: true,
        cachedFetch: true,
        security: true,
        serverErrors: true,
    },

    devtools: false,

    experimental: { viewTransition: true },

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
            meta: [{ name: "theme-color", content: "#000000" }],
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
