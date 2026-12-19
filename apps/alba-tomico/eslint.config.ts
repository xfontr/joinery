import { eslint } from "@joinery/configs";

const COLOUR_UTILITIES =
    "(bg|text|border(-[xytrbles])?|divide|ring|ring-offset|inset-ring|outline|fill|stroke|from|via|to|decoration|accent|caret|shadow|inset-shadow|drop-shadow|placeholder)";

export default [
    ...eslint.createNuxtConfig(),
    eslint.tailwind("layers/design/app/assets/main.css", {
        roles: "bg-default/inverted, text-default/inverted or border-default/inverted",
        typeValues: true,
        brackets: true,
        colourValues: true,
        restrict: [
            {
                pattern: `(^|:)!?${COLOUR_UTILITIES}-(paper|ink|white|black)(/|!|$)`,
                message:
                    '"$0" names a colour, which the invert toggle cannot swap: use bg-default/inverted or text-default/inverted.',
            },
            {
                pattern: "(^|:)!?text-(xs|sm|base|lg|[2-9]xl)(/|!|$)",
                message:
                    "\"$0\" is Tailwind's type scale, not the site's: use text-m, text-l, text-xl, text-xxl or text-status.",
            },
            {
                // Zero stays allowed, since `inset-0` and `top-0` carry no size
                pattern: String.raw`(^|:)!?-?(p[xytrblse]?|m[xytrblse]?|gap(-[xy])?|space-[xy]|inset(-[xy])?|top|right|bottom|left|start|end)-([1-9]|0\.|px(/|!|$)|\[|\()`,
                message:
                    '"$0" hard-codes a spacing value: use s, m or l, or add a --spacing-* token to main.css.',
            },
            {
                pattern: String.raw`(^|:)(min|max)-[\[(]`,
                message:
                    '"$0" hard-codes a breakpoint: use phone, wide, tablet, laptop or desktop, or add a --breakpoint-* token to main.css.',
            },
            {
                pattern: String.raw`(^|:)!?-?z-(\d|\[|\()`,
                message: '"$0" hard-codes a z-index: use z-s, z-m, z-l, z-xl or z-xxl.',
            },
        ],
    }),
    eslint.i18nKeys("i18n/locales/*.json"),
    eslint.layerBoundaries({
        cores: ["design", "genres"],
        kit: ["app/components/", "app/composables/", "i18n/"],
    }),
];
