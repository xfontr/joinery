import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../../shared/constants.ts";
import type { Settings } from "../../shared/types/Settings.ts";
import { onMocks, type RouteEvent } from "../testing/routes.ts";

const mocks = onMocks();

const handler = (await import("./settings.get.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<Settings>;

describe("GET /api/settings", () => {
    it("fills what the store's settings leave out with the defaults", async () => {
        await mocks.store().writeSettings({ ...DEFAULT_SETTINGS, pauseMs: 1200 });

        expect(await handler({})).toEqual({ ...DEFAULT_SETTINGS, pauseMs: 1200 });
    });
});
