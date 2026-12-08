import { fileURLToPath } from "node:url";
import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
    modules: [fileURLToPath(new URL("../../../module.ts", import.meta.url))],

    joinery: {
        hydration: true,
    },

    compatibilityDate: "2025-01-15",
    devtools: false,
    telemetry: false,
});
