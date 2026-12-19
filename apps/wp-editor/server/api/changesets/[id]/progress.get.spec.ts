import { describe, expect, it } from "vitest";
import type { RunReport } from "../../../../shared/types/RunReport.ts";
import { onMocks, type RouteEvent } from "../../../testing/routes.ts";

const OPEN = "0002-limpiar-encabezados";

const RUN = {
    kind: "apply",
    at: "2026-10-21T10:00:00.000Z",
    ok: ["posts-101"],
    refused: [],
    failed: [],
    warnings: [],
} satisfies RunReport;

const mocks = onMocks();

const handler = (await import("./progress.get.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<RunReport | null>;

describe("GET /api/changesets/:id/progress", () => {
    it("answers the newest run while it is still saving progress", async () => {
        const running = { ...RUN, incomplete: true, total: 5, current: "posts-102" } as const;

        await mocks.store().writeRun(OPEN, running);

        expect(await handler({ params: { id: OPEN } })).toEqual(running);
    });

    it("answers null once the newest run has finished", async () => {
        await mocks.store().writeRun(OPEN, RUN);

        expect(await handler({ params: { id: OPEN } })).toBeNull();
    });
});
