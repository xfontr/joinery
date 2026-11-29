import { imagekitHandlers } from "@joinery/content/testing";
import { setupServer } from "msw/node";
import { GALLERIES, IMAGEKIT_URL } from "../e2e/fakes.ts";

// Every deploy sets NUXT_SITE_ENV and reads the live account; dev, CI and e2e builds read the fakes
if (!process.env.NUXT_SITE_ENV) {
    // Set before Nuxt loads `.env`, which never overrides a variable already set
    process.env.NUXT_CONTENT_VENDOR_BASE_URL = IMAGEKIT_URL;
    process.env.NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY = "mock";

    setupServer(...imagekitHandlers(IMAGEKIT_URL, GALLERIES)).listen({
        onUnhandledFrame: ({ frame, defaults }) => {
            if (frame.protocol !== "http") return;

            const { request } = frame.data as { request: Request };

            if (new URL(request.url).hostname.endsWith("imagekit.io")) defaults.error();
        },
    });
}
