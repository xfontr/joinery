import { setupServer } from "msw/node";
import type { RequestHandler } from "msw";
import { recordServerConsole } from "./server.ts";

/**
 * Answers the app's vendor calls with `handlers` and records its console, from a `node --import`
 * preload; a request no handler matches fails, so a vendor the app starts calling can't go unfaked.
 */
export const fakeVendors = (...handlers: RequestHandler[]): void => {
    setupServer(...handlers).listen({ onUnhandledFrame: "error" });
    recordServerConsole();
};
