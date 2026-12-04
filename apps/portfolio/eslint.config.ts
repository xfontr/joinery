import { eslint } from "@joinery/configs";

// Black and white are colours too, which the palette-step ban leaves to each app
const blackOrWhite = {
    pattern: "(^|:)(bg|text|border|divide|ring|outline|decoration|fill|stroke)-(black|white)(/|$)",
    message: '"$0" is a raw colour: use a role such as bg-default, text-muted or border-accented.',
};

export default [
    ...eslint.createNuxtConfig(),
    eslint.tailwind("app/assets/main.css", {
        roles: "a role such as bg-default, text-muted or border-accented",
        brackets: true,
        restrict: [blackOrWhite],
    }),
    eslint.i18nKeys("i18n/locales/*.json"),
    {
        // The plugin is only registered for these, so a rule set outside them fails on any `.js`.
        files: ["**/*.vue", "**/*.ts"],
        rules: {
            "better-tailwindcss/no-unknown-classes": [
                "error",
                // `dark` scopes Nuxt UI's dark roles to one section, such as the map bands
                { ignore: ["^tone-(good|warn|bad)$", "^dark$"] },
            ],
        },
    },

    {
        // Pages that predate the page-shape rules; drop a path once its page is split into sections.
        files: [
            "app/pages/index.vue",
            "app/pages/work/index.vue",
            "app/pages/about.vue",
            "app/pages/method.vue",
            "app/pages/agentic-workflows.vue",
            String.raw`app/pages/work/\[app\].vue`,
        ],
        rules: {
            "vue/max-lines-per-block": "warn",
            "vue/max-template-depth": "warn",
            "vue/no-restricted-syntax": "warn",
        },
    },
];
