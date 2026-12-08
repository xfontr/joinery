import { eslint } from "@joinery/configs";

// Black and white are colours too, which the palette-step ban leaves to each app
const blackOrWhite = {
    pattern: "(^|:)(bg|text|border|divide|ring|outline|decoration|fill|stroke)-(black|white)(/|$)",
    message: '"$0" is a raw colour: use a role such as bg-default, text-muted or border-accented.',
};

export default [
    ...eslint.createNuxtConfig(),
    { ignores: [".report", "public/embed"] },
    eslint.tailwind("layers/design/app/assets/main.css", {
        roles: "a role such as bg-default, text-muted or border-accented",
        brackets: true,
        restrict: [blackOrWhite],
    }),
    eslint.i18nKeys("i18n/locales/*.json"),
    eslint.layerBoundaries({
        cores: ["design", "snapshot", "docs", "github"],
        kit: ["app/components/", "app/types/", "app/utils/"],
    }),
    {
        // The plugin is only registered for these, so a rule set outside them fails on any `.js`.
        files: ["**/*.vue", "**/*.ts"],
        rules: {
            "better-tailwindcss/no-unknown-classes": [
                "error",
                {
                    ignore: [
                        "^tone-(good|warn|bad)$",
                        "^(data-table|numeric|embedded-report|widget-wiggle)$",
                        "^(skyline|tower|cell|cards|segment|is-selected|is-highlighted)$",
                    ],
                },
            ],
        },
    },

    {
        // Pages that predate the page-shape rules; drop a path once its page is split into sections.
        files: [
            "app/pages/index.vue",
            String.raw`layers/audits/app/pages/audits/\[id\].vue`,
            "layers/audits/app/pages/audits/index.vue",
            String.raw`layers/benchmarks/app/pages/benchmarks/\[id\].vue`,
            "layers/benchmarks/app/pages/benchmarks/index.vue",
            String.raw`layers/decisions/app/pages/decisions/\[id\].vue`,
            "layers/decisions/app/pages/decisions/index.vue",
            "layers/health/app/pages/coverage.vue",
            "layers/health/app/pages/deps.vue",
            "layers/health/app/pages/issues.vue",
            "layers/projects/app/pages/changelog.vue",
            "layers/projects/app/pages/graph.vue",
            String.raw`layers/projects/app/pages/projects/\[name\].vue`,
            "layers/projects/app/pages/projects/index.vue",
            "layers/telemetry/app/pages/telemetry.vue",
            String.raw`layers/wiki/app/pages/wiki/\[...slug\].vue`,
            "layers/wiki/app/pages/wiki/index.vue",
            String.raw`layers/workflows/app/pages/workflows/\[id\]/index.vue`,
            String.raw`layers/workflows/app/pages/workflows/\[id\]/settings.vue`,
            "layers/workflows/app/pages/workflows/index.vue",
            "layers/workflows/app/pages/workflows/new.vue",
        ],
        rules: {
            "vue/max-lines-per-block": "warn",
            "vue/max-template-depth": "warn",
            "vue/no-restricted-syntax": "warn",
        },
    },

    // `pnpm exec nx collect @joinery/developer-portal` vendors Nx's graph client and Istanbul's HTML
    // report in here, minified; the shared `**/coverage` ignore only catches half of it.
    { ignores: ["public/embed/**"] },
];
