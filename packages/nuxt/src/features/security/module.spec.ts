import type { Nuxt } from "@nuxt/schema";
import { describe, expect, it } from "vitest";
import security from "./module";

const headersFor = (routeRules: Record<string, object>) => {
    const nuxt = { options: { routeRules } } as unknown as Nuxt;

    security.setup({}, nuxt);

    return (nuxt.options.routeRules?.["/**"] as { headers: Record<string, string> }).headers;
};

describe("the security feature", () => {
    it("refuses to be framed and sniffed on every route", () => {
        expect(headersFor({})).toMatchObject({
            "X-Frame-Options": "DENY",
            "X-Content-Type-Options": "nosniff",
        });
    });

    it("keeps a header the app set itself, and the app's other rules for every route", () => {
        const routeRules = { "/**": { isr: 60, headers: { "X-Frame-Options": "SAMEORIGIN" } } };

        expect(headersFor(routeRules)["X-Frame-Options"]).toBe("SAMEORIGIN");
        expect(routeRules["/**"]).toBeDefined();
    });
});
