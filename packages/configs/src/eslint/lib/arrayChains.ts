import joinery from "../rules/index.ts";

const arrayChains: object = {
    ignores: ["**/*.spec.ts"],
    plugins: { joinery },
    rules: { "joinery/array-chain-shape": "error" },
};

export default arrayChains;
