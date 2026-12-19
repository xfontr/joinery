import joinery from "../rules/index.ts";

const layerImports: object = {
    files: ["**/layers/**/*.ts", "**/layers/**/*.vue"],
    // A layer's config loads before Nuxt registers any alias
    ignores: ["**/layers/*/nuxt.config.ts"],
    plugins: { joinery },
    rules: {
        "joinery/no-parent-imports": "error",
    },
};

export default layerImports;
