import { fileURLToPath } from "node:url";

export default defineNuxtConfig({
    css: [fileURLToPath(new URL("./app/assets/main.css", import.meta.url))],

    ui: {
        colorMode: false,
        theme: {
            colors: ["primary", "neutral"],
        },
    },

    // Per family, since Nuxt UI's default weights merge into `defaults` and would add 400, the
    // weight the old site never loaded and so rendered in 300
    fonts: {
        families: [{ name: "Montserrat", weights: [300, 600, 900], preload: true }],
    },
});
