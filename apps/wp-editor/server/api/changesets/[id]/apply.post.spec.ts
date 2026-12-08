import { describe, expect, it } from "vitest";
import type { RunReport } from "../../../../shared/types/RunReport.ts";
import { onMocks, type RouteEvent } from "../../../testing/routes.ts";

const OPEN = "0002-limpiar-encabezados";

const mocks = onMocks();

const handler = (await import("./apply.post.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<RunReport>;

describe("POST /api/changesets/:id/apply", () => {
    it("refuses with a 409 while the review gate is shut, writing nothing", async () => {
        const live = mocks.live("posts-103");

        await expect(handler({ params: { id: OPEN } })).rejects.toMatchObject({
            statusCode: 409,
            message: expect.stringMatching(/^3 of 5 /),
        });
        expect(mocks.live("posts-103")).toBe(live);
    });

    it("writes every pending article of that changeset and refuses the one WordPress moved", async () => {
        const store = mocks.store();

        await store.writeSettings({
            ...(await store.readSettings()),
            reviewGate: "none",
            pauseMs: 0,
        });

        const report = await handler({ params: { id: OPEN } });
        const proposed = (await store.readItem(OPEN, "posts-103"))!.proposal!.content;

        expect(report.ok).toEqual(["posts-101", "posts-102", "posts-103", "posts-104"]);
        expect(report.refused.map(({ key }) => key)).toEqual(["posts-105"]);
        expect(mocks.live("posts-103")).toBe(proposed);
        expect((await store.listRuns(OPEN))[0]).toEqual(report);
    });
});
