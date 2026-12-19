import { serveStatic } from "@joinery/configs/playwright/setup/static";

serveStatic({ dir: new URL("../.output/public", import.meta.url), trailingSlash: true });
