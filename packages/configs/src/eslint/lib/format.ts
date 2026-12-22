import stylistic from "@stylistic/eslint-plugin";
import formatPlugin from "eslint-plugin-format";
import vuePlugin from "eslint-plugin-vue";
import type { Rule } from "eslint";

const prettierOptions = {
    printWidth: 100,
    tabWidth: 4,
    semi: true,
    singleQuote: false,
    trailingComma: "all",
    arrowParens: "always",
};

// Prettier keeps blank lines but never adds them, so this rule is what inserts them.
const paddingLines = {
    "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "multiline-const", next: "*" },
        { blankLine: "always", prev: "*", next: "multiline-const" },
        { blankLine: "always", prev: "*", next: ["return", "block-like"] },
        { blankLine: "always", prev: "block-like", next: "*" },
    ],
};

const vueRules = vuePlugin.rules as Record<string, Rule.RuleModule>;

// Only the preset's layout rules, so one a factory opts into, like `define-macros-order`, stays on.
const vueLayoutRulesOff = Object.fromEntries(
    vuePlugin.configs["flat/strongly-recommended"]
        .flatMap((config) => Object.keys(config.rules ?? {}))
        .filter((name) => vueRules[name.replace("vue/", "")]?.meta?.type === "layout")
        .map((name) => [name, "off"]),
);

const format: object = {
    files: ["**/*.ts", "**/*.mts", "**/*.cts", "**/*.js", "**/*.mjs", "**/*.cjs"],
    plugins: { format: formatPlugin, "@stylistic": stylistic },
    rules: {
        "format/prettier": ["error", { ...prettierOptions, parser: "typescript" }],
        ...paddingLines,
    },
};

const formatVue: object = {
    files: ["**/*.vue"],
    plugins: { format: formatPlugin, "@stylistic": stylistic },
    rules: {
        ...vueLayoutRulesOff,
        "format/prettier": ["error", { ...prettierOptions, parser: "vue" }],
        ...paddingLines,
    },
};

// pnpm rewrites every `package.json` with 2-space indentation, so they keep it.
const formatJson: object[] = [
    {
        files: ["**/*.json"],
        plugins: { format: formatPlugin },
        languageOptions: { parser: formatPlugin.parserPlain },
        rules: {
            "format/prettier": ["error", { ...prettierOptions, parser: "json" }],
            // The plain parser yields no string tokens, so a no-break space in locale copy is reported.
            "no-irregular-whitespace": "off",
        },
    },
    {
        files: ["**/package.json"],
        rules: {
            "format/prettier": [
                "error",
                { ...prettierOptions, tabWidth: 2, parser: "json-stringify" },
            ],
        },
    },
];

export { format, formatVue, formatJson };
