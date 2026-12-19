import { resolve } from "node:path";

export default defineNuxtConfig({
    runtimeConfig: {
        workflowsDir: resolve(import.meta.dirname, "../../../../data/workflows"),
    },
});
