const pageShape: object = {
    files: ["**/pages/**/*.vue"],
    ignores: ["**/pages/lab*/**"],
    rules: {
        "vue/max-lines-per-block": ["error", { template: 60, script: 50, skipBlankLines: true }],
        "vue/max-template-depth": ["error", { maxDepth: 5 }],
        "vue/no-restricted-syntax": [
            "error",
            {
                selector: "VAttribute[directive=true][key.name.name='for']",
                message:
                    "A page lists its sections: render this list in a section component under components/<page>/.",
            },
        ],
    },
};

export default pageShape;
