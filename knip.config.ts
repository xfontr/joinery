import type { KnipConfig } from "knip";

export default {
    // `pnpm cli` is infrastructure/scripts' own script, not a binary
    ignoreBinaries: ["cli"],
    ignoreDependencies: [
        // Nuxt Icon reads the set through `i-lucide-*` names, never an import
        "@iconify-json/lucide",
        // Run by Nx's inferred `eslint:lint` and Nuxt's `typeCheck`, never imported
        "eslint",
        "vue-tsc",
    ],
    workspaces: {
        ".": {
            entry: [".claude/workflows/*.js"],
            // The extension's design lab is opened in a browser as a file, never imported
            ignore: ["infrastructure/vscode/lab/**"],
        },
        "apps/alba-tomico": {
            // The first is preloaded with `--import` by the `nuxt:build` and `serve` targets; the
            // second is handed to @nuxt/image by path from nuxt.config.ts. Neither is imported
            entry: ["mocks/server.ts", "layers/genres/app/providers/photo.ts"],
        },
        "apps/marina-roustan": {
            entry: ["content.config.ts"],
            // The design labs and their capture scripts are a reference for the build, never imported
            ignore: ["app/lab*/**", ".*.mjs"],
            // Run by cloudflare/wrangler-action in the deploy workflow, never imported
            ignoreDependencies: ["wrangler"],
        },
        "apps/huella-legal": {
            // Preloaded through NODE_OPTIONS, and handed to Storybook's auto-import by path
            entry: ["mocks/server.ts", ".storybook/appConfig.ts"],
        },
        "apps/developer-portal": {
            // The second is an Nx `runtime` input, run by path from package.json; the third is read
            // as text and inlined into <head> by nuxt.config.ts
            entry: ["content.config.ts", "tools/lib/snapshotStamp.ts", "app/assets/siteReveal.js"],
            // Run by cloudflare/wrangler-action in the deploy workflow, never imported
            ignoreDependencies: ["wrangler"],
        },
        "apps/portfolio": {
            // The second is read as text and inlined into <head> by nuxt.config.ts
            entry: ["content.config.ts", "app/assets/siteReveal.js"],
            // Run by cloudflare/wrangler-action in the deploy workflow, never imported
            ignoreDependencies: ["wrangler"],
        },
        "apps/testimonios": {
            // Preloaded through NODE_OPTIONS, never imported
            entry: ["mocks/server.ts"],
            // Run by cloudflare/wrangler-action in the deploy workflow, never imported
            ignoreDependencies: ["wrangler"],
        },
        "packages/i18n": {
            // Handed to @nuxtjs/i18n by its folder and file name, never imported
            entry: ["src/nuxt/runtime/locales/loader.ts"],
        },
        "packages/configs": {
            // A spec runs @playwright/test's `playwright` binary by path
            ignoreDependencies: ["playwright"],
            // Nuxt's alias, which exists only inside the app the setup file runs in
            ignoreUnresolved: ["#app"],
        },
        "packages/nuxt": {
            // Built by path from `test:e2e`, never imported
            entry: ["src/features/*/fixture/nuxt.config.ts", "src/features/*/fixture/app/app.vue"],
            // The seo feature installs them by the path `import.meta.resolve` gives, never an import
            ignoreDependencies: [
                "@nuxtjs/robots",
                "@nuxtjs/sitemap",
                "nuxt-schema-org",
                "nuxt-seo-utils",
            ],
        },
        "infrastructure/scripts": {
            // Run by path from the root package.json's `--dir` scripts, which knip doesn't follow
            entry: ["src/tasks/index.ts"],
        },
    },
} satisfies KnipConfig;
