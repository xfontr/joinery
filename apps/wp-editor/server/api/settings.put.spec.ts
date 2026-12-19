import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../../shared/constants.ts";
import type { Settings } from "../../shared/types/Settings.ts";
import { onMocks, type RouteEvent } from "../testing/routes.ts";

const mocks = onMocks();

const handler = (await import("./settings.put.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<Settings>;

describe("PUT /api/settings", () => {
    it("saves a patch over the current settings", async () => {
        await mocks.store().writeSettings({ ...DEFAULT_SETTINGS, pauseMs: 1200 });

        await handler({ body: { reviewGate: "requested", dryRun: true } });

        expect(await mocks.store().readSettings()).toEqual({
            ...DEFAULT_SETTINGS,
            pauseMs: 1200,
            reviewGate: "requested",
            dryRun: true,
        });
    });

    it.each([
        { reviewGate: "everyone" },
        { bulkApplyMinLevel: "unreviewed" },
        { dryRun: "yes" },
        { pauseMs: 2001 },
        { pauseMs: 1.5 },
    ])("refuses %o with a 409 and saves nothing", async (body) => {
        await expect(handler({ body })).rejects.toMatchObject({ statusCode: 409 });
        expect(await mocks.store().readSettings()).toEqual(DEFAULT_SETTINGS);
    });
});
