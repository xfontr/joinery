export default defineNuxtConfig({
    extends: ["@joinery/forms"],

    // `layers/design` registers it too once it lands; Nuxt installs a module once
    modules: ["@nuxt/ui"],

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
