import { eslint } from "@joinery/configs";

const COLOUR_UTILITIES =
    "(bg|text|border(-[xytrbles])?|divide|ring|ring-offset|inset-ring|outline|fill|stroke|from|via|to|decoration|accent|caret|shadow|inset-shadow|drop-shadow|placeholder)";

export default [
    ...eslint.createNuxtConfig(),
    {
        ...eslint.tailwind("layers/design/app/assets/main.css", {
            roles: "bg-default/muted/elevated/accented/inverted, text-dimmed/muted/toned/default/highlighted/inverted/primary/error or border-muted/default/accented/inverted",
            typeValues: true,
            colourValues: true,
            restrict: [
                {
                    pattern: `(^|:)!?${COLOUR_UTILITIES}-(white|black|paper|rule|night|warm|crimson|ink)(-[a-z]+)*(/|!|$)`,
                    message:
                        '"$0" names a colour, which a night band cannot re-point: use a Nuxt UI role, under `data-dark` where the band is dark.',
                },
            ],
        }),
        // The lab is plain CSS on its own class names, and a production build strips it
        ignores: ["app/lab/**", "app/pages/lab/**"],
    },
];
