import { playwright } from "@joinery/configs";

export default playwright.createConfig({
    port: 4350,
    command: "node --import ./e2e/server.ts .output/server/index.mjs",
    env: {
        NUXT_PUBLIC_SITE_URL: "http://localhost:4350",
        NUXT_SITE_ENV: "production",
    },
});
