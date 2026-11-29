import { imagekitHandlers } from "@joinery/content/testing";
import { recordServerConsole } from "@joinery/configs/playwright/setup/server";
import { setupServer } from "msw/node";
import { GALLERIES } from "./fakes.ts";

// Preloaded into the built app with `node --import`, so it reads the same vendor URL the app does
setupServer(...imagekitHandlers(process.env.NUXT_CONTENT_VENDOR_BASE_URL ?? "", GALLERIES)).listen({
    onUnhandledFrame: "error",
});

recordServerConsole();
