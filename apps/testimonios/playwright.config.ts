import { playwright } from "@joinery/configs";

export default playwright.createConfig({
    port: 4370,
    command: "node --import ./e2e/server.ts .output/server/index.mjs",
    // Nothing listens on it: the preloaded fake answers it inside the server process
    env: {
        NUXT_CONTENT_VENDOR_BASE_URL: "http://localhost/wordpress",
        NUXT_PUBLIC_SITE_URL: "http://localhost:4370",
        // The build defaults to a preview, which robots.txt and every page keep out of search
        NUXT_SITE_ENV: "production",
        NUXT_PUBLIC_TURNSTILE_SITE_KEY: "e2e",
    },
});
