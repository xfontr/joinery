import { playwright } from "@joinery/configs";

const config = playwright.createConfig({
    port: 4360,
    command: "node --import ./e2e/server.ts .output/server/index.mjs",
    widths: [1280],
});

// Every test shares the server's one store and fake WordPress, which `resetMocks` puts back
export default { ...config, workers: 1, fullyParallel: false };
