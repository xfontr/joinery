import { describe, expect, it } from "vitest";
import { portalUrl } from "./portal.ts";

describe("portalUrl", () => {
    // A page that calls it after an `await` has no Nuxt context left to read config from
    it("builds a portal link with no Nuxt context", () => {
        expect(portalUrl("/decisions")).toBe("https://xifre.dev/portal/decisions");
    });

    it("leaves a full URL as it is", () => {
        expect(portalUrl("https://github.com/xfontr")).toBe("https://github.com/xfontr");
    });
});
