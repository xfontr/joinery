import joinery from "../rules/index.ts";

const lengthChecks: object = {
    plugins: { joinery },
    rules: { "joinery/length-as-condition": "error" },
};

export default lengthChecks;
