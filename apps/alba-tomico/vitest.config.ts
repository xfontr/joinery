import { vitest } from "@joinery/configs";

export default vitest.createNuxtConfig({
    root: import.meta.dirname,
    nodeSpecs: ["eslint.config.spec.ts"],
    coverageExclude: ["**/app/pages/**"],
    thresholds: { lines: 90, statements: 90, functions: 87, branches: 84 },
});
