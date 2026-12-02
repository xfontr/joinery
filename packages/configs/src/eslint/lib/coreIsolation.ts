const RESTRICTED_IN_CORE = [
    "@nuxt/*",
    "@nuxtjs/*",
    "nitropack",
    "nitropack/*",
    "h3",
    "h3/*",
    "#nuxt/*",
];

const NO_RUNTIME = {
    group: RESTRICTED_IN_CORE,
    message:
        "src/core/ must not import the Nuxt or Nitro runtime — it is the half a non-Nuxt consumer imports. Put the transport-aware code in src/nuxt/ and hand core what it needs through a port.",
};

const NO_RELATIVE = {
    group: ["./*", "../*"],
    message:
        "Import through #core/*: plain Node, which loads the testing entry, can't resolve an extensionless relative path.",
};

const coreIsolation: object[] = [
    {
        files: ["**/src/core/**/*.ts"],
        ignores: ["**/*.spec.ts"],
        rules: { "no-restricted-imports": ["error", { patterns: [NO_RUNTIME, NO_RELATIVE] }] },
    },
    {
        files: ["**/src/core/**/*.spec.ts"],
        rules: { "no-restricted-imports": ["error", { patterns: [NO_RUNTIME] }] },
    },
];

export default coreIsolation;
