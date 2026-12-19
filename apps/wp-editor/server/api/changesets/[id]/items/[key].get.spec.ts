import { describe, expect, it } from "vitest";
import type { Item } from "../../../../../shared/types/Item.ts";
import { onMocks, type RouteEvent } from "../../../../testing/routes.ts";

const OPEN = "0002-limpiar-encabezados";

onMocks();

const handler = (await import("./[key].get.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<Item>;

const get = (key: string) => handler({ params: { id: OPEN, key } });

describe("GET /api/changesets/:id/items/:key", () => {
    it("returns the article with both bodies, which the changeset's list leaves out", async () => {
        const item = await get("posts-101");

        expect(item.base.content).toContain("<");
        expect(item.proposal?.content).toContain("<");
    });

    it("answers 404 for an article the changeset doesn't hold", async () => {
        await expect(get("posts-999")).rejects.toMatchObject({ statusCode: 404 });
    });

    it("refuses a key that could walk out of the store", async () => {
        await expect(get("../settings")).rejects.toMatchObject({ statusCode: 409 });
    });
});
