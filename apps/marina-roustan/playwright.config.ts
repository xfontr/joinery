import { playwright } from "@joinery/configs";

export default playwright.createConfig({
    port: 4350,
    // The header shows its links inline from Tailwind's `md`
    desktopFrom: 768,
    // A Spanish browser, so `/` isn't redirected to `/fr/`
    locale: "es-ES",
    command: "node --import ./e2e/server.ts .output/server/index.mjs",
    env: {
        NUXT_PUBLIC_SITE_URL: "http://localhost:4350",
        NUXT_SITE_ENV: "production",
        NUXT_TURNSTILE_SECRET_KEY: "e2e",
        NUXT_PUBLIC_TURNSTILE_SITE_KEY: "e2e",
        NUXT_MAIL_API_KEY: "e2e",
    },
});
