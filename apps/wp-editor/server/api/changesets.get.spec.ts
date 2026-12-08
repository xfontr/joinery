import { describe, expect, it } from "vitest";
import type { Changeset } from "../../shared/types/Changeset.ts";
import { onMocks, type RouteEvent } from "../testing/routes.ts";

onMocks();

const handler = (await import("./changesets.get.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<(Changeset & { counts: Record<string, number> })[]>;

describe("GET /api/changesets", () => {
    it("lists the newest changeset first, each with its derived status and counts", async () => {
        const [open, closed] = await handler({});

        expect(open).toMatchObject({
            id: "0002-limpiar-encabezados",
            status: "open",
            counts: { articles: 7, scanned: 6, proposals: 5, pending: 5, applied: 0, rejected: 0 },
        });
        expect(closed).toMatchObject({
            id: "0001-ortografia",
            status: "closed",
            counts: { proposals: 3, pending: 0, applied: 2, rejected: 1 },
        });
    });
});
