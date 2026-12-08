import { eslint } from "@joinery/configs";

export default [
    ...eslint.createNodeConfig(),
    // The node preset has no Vue parser, and the e2e fixture's app is the only `.vue` here
    { ignores: ["src/features/*/fixture/**/*.vue"] },
];
