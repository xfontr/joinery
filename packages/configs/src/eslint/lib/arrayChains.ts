import joinery from "../rules/index.ts";

const arrayChains: object = {
    ignores: ["**/*.spec.ts"],
    plugins: { joinery },
    rules: {
        "joinery/array-chain-shape": "error",
        "joinery/no-flat-map-filter": "error",
        "joinery/pure-array-callback": "error",
    },
};

export default arrayChains;
