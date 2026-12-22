import joinery from "../rules/index.ts";

const promises: object = {
    ignores: ["**/*.spec.ts"],
    plugins: { joinery },
    rules: { "joinery/no-nested-promise-all": "error" },
};

export default promises;
