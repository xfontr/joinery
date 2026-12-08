import { wordpressHandlers } from "@joinery/content/testing";
import { fakeVendors } from "@joinery/configs/playwright/setup/vendors";
import { CONTENT } from "./fakes.ts";

// Preloaded into the built app with `node --import`, so it reads the same vendor URL the app does
fakeVendors(...wordpressHandlers(process.env.NUXT_CONTENT_VENDOR_BASE_URL ?? "", CONTENT));
