import { serveStatic } from "@joinery/configs/playwright/setup/static";

// The personal site's deploy carries this build at `/portal/`
serveStatic({
    dir: new URL("../.output/public", import.meta.url),
    base: "/portal/",
    trailingSlash: false,
});
