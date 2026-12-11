import { vitest } from "@joinery/configs";

export default vitest.createNuxtConfig({
    root: import.meta.dirname,
    coverageExclude: ["**/app/pages/**", "**/app/lab/**"],
});
