export default defineNuxtConfig({
    extends: ["@joinery/forms"],

    runtimeConfig: {
        mail: {
            from: "web@testimoniosparalahistoria.com",
        },
    },

    // The two secrets are Cloudflare Pages variables, which the build in GitHub Actions never sees
    joinery: {
        env: ["NUXT_PUBLIC_TURNSTILE_SITE_KEY"],
    },
});
