import { describe, expect, it } from "vitest";
import type { RunReport } from "../../../../shared/types/RunReport.ts";
import { onMocks, type RouteEvent } from "../../../testing/routes.ts";

const OPEN = "0002-limpiar-encabezados";

const mocks = onMocks();

const handler = (await import("./dry-run.post.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<RunReport>;

describe("POST /api/changesets/:id/dry-run", () => {
    it("checks every pending article of that changeset and writes none of them", async () => {
        const store = mocks.store();

        await store.writeSettings({ ...(await store.readSettings()), pauseMs: 0 });

        const live = mocks.live("posts-103");
        const report = await handler({ params: { id: OPEN } });

        expect(report).toMatchObject({
            kind: "dry-run",
            ok: ["posts-101", "posts-102", "posts-103", "posts-104"],
        });
        expect(report.refused.map(({ key }) => key)).toEqual(["posts-105"]);
        expect(mocks.live("posts-103")).toBe(live);
    });

    it("refuses an id that could walk out of the store", async () => {
        await expect(handler({ params: { id: ".." } })).rejects.toMatchObject({ statusCode: 409 });
    });
});
