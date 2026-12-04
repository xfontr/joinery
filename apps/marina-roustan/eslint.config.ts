import { eslint } from "@joinery/configs";

export default [
    ...eslint.createNuxtConfig(),
    eslint.tailwind("layers/design/app/assets/main.css", {
        roles: "bg-default/muted/elevated/accented/inverted, text-dimmed/muted/toned/default/highlighted/inverted/primary/secondary/error or border-muted/default/accented/inverted",
        typeValues: true,
        colourValues: true,
    }),
    { ignores: [".bench-shots.mjs", ".lab-*.mjs"] },
];
