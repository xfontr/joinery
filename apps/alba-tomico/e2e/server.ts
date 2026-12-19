import { imagekitHandlers } from "@joinery/content/testing";
import { fakeVendors } from "@joinery/configs/playwright/setup/vendors";
import { GALLERIES } from "./fakes.ts";

// Preloaded into the built app with `node --import`, so it reads the same vendor URL the app does
fakeVendors(...imagekitHandlers(process.env.NUXT_CONTENT_VENDOR_BASE_URL ?? "", GALLERIES));
