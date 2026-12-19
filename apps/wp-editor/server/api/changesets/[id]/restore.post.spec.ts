import { describe, expect, it } from "vitest";
import type { RunReport } from "../../../../shared/types/RunReport.ts";
import { onMocks, type RouteEvent } from "../../../testing/routes.ts";

const mocks = onMocks();

const handler = (await import("./restore.post.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<RunReport>;

describe("POST /api/changesets/:id/restore", () => {
    it("writes back the base of every article that changeset applied", async () => {
        const store = mocks.store();

        await store.writeSettings({ ...(await store.readSettings()), pauseMs: 0 });

        const report = await handler({ params: { id: "0001-ortografia" } });
        const base = (await store.readItem("0001-ortografia", "posts-101"))!.base.content;

        expect(report.ok).toEqual(["posts-101", "posts-103"]);
        expect(mocks.live("posts-101")).toBe(base);
    });

    it("refuses with a 409 when the changeset applied nothing", async () => {
        await expect(handler({ params: { id: "0002-limpiar-encabezados" } })).rejects.toMatchObject(
            { statusCode: 409 },
        );
    });
});
