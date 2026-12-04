export default defineNuxtConfig({
    extends: ["@joinery/forms"],

    runtimeConfig: {
        mail: {
            from: "info@huellalegal.com",
        },
    },

    joinery: {
        env: ["NUXT_TURNSTILE_SECRET_KEY", "NUXT_PUBLIC_TURNSTILE_SITE_KEY", "NUXT_MAIL_API_KEY"],
    },
});
