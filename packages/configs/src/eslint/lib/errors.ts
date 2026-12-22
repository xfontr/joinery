import joinery from "../rules/index.ts";

const errors: object = {
    ignores: ["**/*.spec.ts"],
    plugins: { joinery },
    rules: { "joinery/no-silent-catch": "error" },
};

export default errors;
