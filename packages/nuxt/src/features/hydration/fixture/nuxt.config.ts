import { fileURLToPath } from "node:url";
import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
    // Inline options, since the `joinery` key is only typed once Nuxt generates `.nuxt/`
    modules: [[fileURLToPath(new URL("../../../module.ts", import.meta.url)), { hydration: true }]],

    compatibilityDate: "2025-01-15",
    devtools: false,
    telemetry: false,
});
