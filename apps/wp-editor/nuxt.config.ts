// `@nuxtjs/i18n` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: ["@nuxtjs/i18n", "@nuxt/ui"],

    ssr: false,
    devtools: false,

    css: ["~/assets/css/main.css"],

    typescript: {
        typeCheck: false,
    },

    devServer: {
        host: "127.0.0.1",
        port: 3100,
    },

    colorMode: {
        preference: "system",
    },

    runtimeConfig: {
        wordpress: {
            baseURL: "",
            username: "",
            applicationPassword: "",
        },
        editor: {
            store: "",
        },
    },

    app: {
        head: {
            title: "WP Editor",
        },
    },

    i18n: {
        locales: [{ code: "en", language: "en", file: "en.json" }],
        defaultLocale: "en",
        strategy: "no_prefix",
        detectBrowserLanguage: false,
    },
});
