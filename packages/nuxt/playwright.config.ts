import { playwright } from "@joinery/configs";

export default playwright.createConfig({
    port: 4360,
    command:
        "node --import ./e2e/server.ts src/features/hydration/fixture/.output/server/index.mjs",
});
