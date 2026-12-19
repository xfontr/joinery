import { fileURLToPath } from "node:url";

export default defineNuxtConfig({
    modules: ["@nuxt/ui", "@nuxt/fonts"],

    css: [fileURLToPath(new URL("./app/assets/main.css", import.meta.url))],

    ui: {
        colorMode: false,
        theme: {
            colors: ["primary", "secondary", "neutral", "error"],
        },
    },

    fonts: {
        defaults: {
            weights: [300, 400, 500, 600],
            styles: ["normal", "italic"],
            subsets: ["latin", "latin-ext"],
            preload: true,
        },
    },
});
