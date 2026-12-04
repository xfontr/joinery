export default defineNuxtConfig({
    modules: ["@nuxtjs/turnstile"],

    runtimeConfig: {
        forms: {
            slowRepliesUntil: "",
        },

        mail: {
            baseURL: "https://api.resend.com",
            apiKey: "",
            from: "web@marinaroustan.com",
        },

        // Declared empty so the module's always-pass dev keys never apply
        turnstile: {
            secretKey: "",
        },

        public: {
            turnstile: {
                siteKey: "",
            },
        },
    },

    // The two secrets are Cloudflare Pages variables, which the build in GitHub Actions never sees
    joinery: {
        env: ["NUXT_PUBLIC_TURNSTILE_SITE_KEY"],
    },
});
