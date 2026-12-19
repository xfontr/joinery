import { eslint } from "@joinery/configs";

export default [
    ...eslint.createNuxtConfig(),
    eslint.tailwind("layers/design/app/assets/main.css", {
        roles: "bg-default/muted/elevated/accented/inverted, text-dimmed/muted/toned/default/highlighted/inverted/primary/secondary/error or border-muted/default/accented/inverted",
        typeValues: true,
        brackets: true,
        colourValues: true,
    }),
    {
        ...eslint.i18nKeys("i18n/locales/*.json"),
        ignores: ["**/*.spec.ts", "**/e2e/**"],
    },
    { ignores: [".bench-shots.mjs"] },
];
