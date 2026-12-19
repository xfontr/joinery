import { describe, expect, it } from "vitest";
import { onMocks, type RouteEvent } from "../../testing/routes.ts";

const mocks = onMocks();

const handler = (await import("./[id].get.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<{ bulkBlocker: string | null; restoreBlocker: string | null; items: unknown[] }>;

const get = (id: string) => handler({ params: { id } });

describe("GET /api/changesets/:id", () => {
    it("says why bulk apply and restore are shut while articles wait for review", async () => {
        const view = await get("0002-limpiar-encabezados");

        expect(view.bulkBlocker).toMatch(/^3 of 5 /);
        expect(view.restoreBlocker).not.toBeNull();
    });

    it("opens bulk apply once the review gate is off", async () => {
        const store = mocks.store();

        await store.writeSettings({ ...(await store.readSettings()), reviewGate: "none" });

        expect((await get("0002-limpiar-encabezados")).bulkBlocker).toBeNull();
    });

    // Every action refreshes this view, so a body here is re-sent for every article each time
    it("lists the articles without either body", async () => {
        const { items } = await get("0002-limpiar-encabezados");

        expect(items.length).toBeGreaterThan(0);
        expect(JSON.stringify(items)).not.toContain('"content"');
    });

    it("answers 404 for a changeset the store doesn't hold", async () => {
        await expect(get("0009-nada")).rejects.toMatchObject({ statusCode: 404 });
    });

    it("refuses an id that could walk out of the store", async () => {
        await expect(get("../settings")).rejects.toMatchObject({ statusCode: 409 });
    });
});
