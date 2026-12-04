// This layer extends the package, so its values outrank the package's defaults; app layers don't
export default defineNuxtConfig({
    extends: ["@joinery/forms"],

    runtimeConfig: {
        mail: {
            from: "web@marinaroustan.com",
            to: "marinaroustan@marinaroustan.com",
        },

        public: {
            forms: {
                contact: { acceptsPhone: true, requiresMessage: false },
            },
        },
    },

    // The two secrets are Cloudflare Pages variables, which the build in GitHub Actions never sees
    joinery: {
        env: ["NUXT_PUBLIC_TURNSTILE_SITE_KEY"],
    },
});
