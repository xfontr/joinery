import { vitest } from "@joinery/configs";

export default vitest.createNuxtConfig({
    root: import.meta.dirname,
    nodeSpecs: ["app/utils/**/*.spec.ts"],
    setupFiles: ["./vitest.setup.ts"],
    blankMessages: true,
});
