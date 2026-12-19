import betterTailwind from "eslint-plugin-better-tailwindcss";

const { plugins, rules } = betterTailwind.configs["recommended-error"];

interface Restriction {
    pattern: string;
    message: string;
}

export interface TailwindBans {
    /** Bans every palette step, offering these roles instead, e.g. `bg-default or text-muted`. */
    roles?: string;
    /** Bans an arbitrary `text-`, `leading-` or `tracking-` value, so type comes from tokens. */
    typeValues?: boolean;
    /** Bans a colour written as a value: a hex, a colour function, a variable or a named colour. */
    colourValues?: boolean;
    /** Bans every arbitrary value in brackets, and every `min-[…]`/`max-[…]` breakpoint. */
    brackets?: boolean;
    /** The app's own restrictions, checked after the colour and type bans and before `brackets`. */
    restrict?: Restriction[];
}

const COLOUR_UTILITIES =
    "(bg|text|border(-[xytrbles])?|divide|ring|ring-offset|inset-ring|outline|fill|stroke|from|via|to|decoration|accent|caret|shadow|inset-shadow|drop-shadow|placeholder)";

const paletteSteps = (roles: string): Restriction => ({
    // Every step, Tailwind's own palettes included; `!` is v4's important marker, either side
    pattern: `(^|:)!?${COLOUR_UTILITIES}-[a-z]+(-[a-z]+)*-(50|[1-9]00|950)(/|!|$)`,
    message: `"$0" names a palette step: use ${roles}.`,
});

const COLOUR_VALUES: Restriction = {
    // A bare word in brackets is a CSS named colour; a type hint other than `color:` in the
    // paren form marks a size, so it stays allowed
    pattern: String.raw`(^|:)!?${COLOUR_UTILITIES}-(\((color:)?--|\[(#|rgb|hsl|oklch|oklab|lab|lch|hwb|color|var|--|[a-z]+\]))`,
    message: '"$0" hard-codes a colour: use a Nuxt UI role, or add the token to main.css.',
};

const TYPE_VALUES: Restriction = {
    pattern: String.raw`(^|:)!?(text|leading|tracking)-\[`,
    message: '"$0" hard-codes a type value: add a --text-* or --tracking-* token to main.css.',
};

const BRACKETS: Restriction = {
    pattern: String.raw`^.*-\[.*\]$`,
    message: '"$0" hard-codes a value: use the scale, or add a token to main.css.',
};

const BREAKPOINTS: Restriction = {
    pattern: String.raw`(^|:)(min|max)-\[`,
    message: '"$0" hard-codes a breakpoint: add a --breakpoint-* token to main.css.',
};

// The plugin reports only a class's first matching restriction, so `text-[#333]` is a type value
const restrictionsFor = ({
    roles,
    typeValues,
    colourValues,
    brackets,
    restrict = [],
}: TailwindBans) => [
    ...(roles === undefined ? [] : [paletteSteps(roles)]),
    ...(typeValues ? [TYPE_VALUES] : []),
    ...(colourValues ? [COLOUR_VALUES] : []),
    ...restrict,
    ...(brackets ? [BREAKPOINTS, BRACKETS] : []),
];

const tailwind = (entryPoint: string, bans: TailwindBans = {}): object => {
    const restrictions = restrictionsFor(bans);

    return {
        files: ["**/*.vue", "**/*.ts"],
        plugins,
        rules: {
            ...rules,
            "better-tailwindcss/enforce-consistent-line-wrapping": "off",
            ...(restrictions.length > 0 && {
                "better-tailwindcss/no-restricted-classes": ["error", { restrict: restrictions }],
            }),
        },
        settings: { "better-tailwindcss": { entryPoint } },
    };
};

export default tailwind;
