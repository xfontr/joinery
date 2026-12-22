const functionLength: object = {
    ignores: ["**/*.spec.ts"],
    rules: {
        "max-lines-per-function": [
            "error",
            { max: 60, skipBlankLines: true, skipComments: true, IIFEs: true },
        ],
    },
};

export default functionLength;
