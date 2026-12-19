import { playwright } from "@joinery/configs";
import { IMAGEKIT_URL } from "./e2e/fakes.ts";

export default playwright.createConfig({
    port: 4340,
    widths: [1280],
    command: "node --import ./e2e/server.ts .output/server/index.mjs",
    env: {
        NUXT_CONTENT_VENDOR_BASE_URL: IMAGEKIT_URL,
        NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY: "e2e",
        NUXT_SITE_ENV: "production",
    },
});
