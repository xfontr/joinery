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

    typescript: {
        typeCheck: "build",
    },

    // `NUXT_SITE_ENV` overrides `env`, and anything but `production` is served `noindex`
    site: {
        url: "https://www.testimoniosparalahistoria.com",
        name: "Testimonios para la Historia",
        env: "preview",
    },

    content: {
        vendor: {
            name: "wordpress",
            baseURL: "",
        },
    },

    i18n: {
        locales: [{ code: "es", language: "es-ES", file: "es.json" }],
        defaultLocale: "es",
        strategy: "no_prefix",
        detectBrowserLanguage: false,
    },
});
