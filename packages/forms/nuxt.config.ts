export default defineNuxtConfig({
    modules: ["@nuxtjs/turnstile"],

    runtimeConfig: {
        forms: {
            slowRepliesUntil: "",
        },

        mail: {
            to: "",
            baseURL: "https://api.resend.com",
            apiKey: "",
            from: "",
        },

        // Declared empty so the module's always-pass dev keys never apply
        turnstile: {
            secretKey: "",
        },

        public: {
            forms: {
                contact: { acceptsPhone: false, requiresMessage: true },
            },

            turnstile: {
                siteKey: "",
            },
        },
    },
});
