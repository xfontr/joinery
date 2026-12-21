import { eslint } from "@joinery/configs";

export default [{ ignores: ["lab/**"] }, ...eslint.createNodeConfig(), eslint.pureDomain];
