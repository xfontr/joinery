// `@nuxtjs/i18n` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: ["@nuxtjs/i18n", "@nuxt/ui", "@nuxt/fonts", "@nuxt/image", "@joinery/content/nuxt"],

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
        provider: "imagekit",
        // A photo's `src` is already the file's full ImageKit URL, so the provider only adds `tr`
        imagekit: { baseURL: "" },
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
