const NO_TOOLS = {
    group: ["**/tools/**", "**/tools"],
    message: "app/ and server/ must not import the Node-only tools layer.",
};

const NO_SERVER = {
    group: ["**/server/**", "**/server"],
    message:
        "Call server code from server/, where Nitro auto-imports it; move what app/ also needs into shared/.",
};

const ban = (patterns: object[]) => ({
    "no-restricted-imports": ["error", { patterns }],
});

const layerIsolation: object[] = [
    {
        files: ["**/app/**/*.{ts,vue}"],
        ignores: ["**/*.spec.ts"],
        rules: ban([NO_TOOLS, NO_SERVER]),
    },
    // A spec never ships to the browser, so it may build fixtures with server code
    { files: ["**/app/**/*.spec.ts", "**/server/**/*.ts"], rules: ban([NO_TOOLS]) },
];

export default layerIsolation;
