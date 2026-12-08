import { describe, expect, it } from "vitest";
import { onMocks, type RouteEvent } from "../../../../testing/routes.ts";

const OPEN = "0002-limpiar-encabezados";

const mocks = onMocks();

const handler = (await import("./[key].put.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<unknown>;

const put = (key: string, body: unknown) => handler({ params: { id: OPEN, key }, body });

describe("PUT /api/changesets/:id/items/:key", () => {
    it("saves the edit and sends a confirmed article back to seen", async () => {
        await put("posts-101", { content: "<p>Nuevo</p>", title: "Nuevo título" });

        const item = await mocks.store().readItem(OPEN, "posts-101");

        expect(item?.proposal).toMatchObject({ content: "<p>Nuevo</p>", title: "Nuevo título" });
        expect(item?.state.level).toBe("seen");
    });

    it("keeps the change-maker's review request, whatever the edit sends", async () => {
        await put("posts-104", { content: "<p>Nuevo</p>", reviewRequested: "" });

        expect((await mocks.store().readItem(OPEN, "posts-104"))?.proposal?.reviewRequested).toBe(
            "Une dos párrafos en uno y cambia el título, más allá de quitar clases.",
        );
    });

    it.each([
        null,
        {},
        { content: 1 },
        { content: "<p>x</p>", title: 2 },
        { content: "<p>x</p>", excerpt: [] },
    ])("refuses the body %o with a 409 and keeps the proposal", async (body) => {
        const before = await mocks.store().readItem(OPEN, "posts-102");

        await expect(put("posts-102", body)).rejects.toMatchObject({ statusCode: 409 });
        expect(await mocks.store().readItem(OPEN, "posts-102")).toEqual(before);
    });

    it("refuses with a 409 an article with no proposal to edit", async () => {
        await expect(put("posts-106", { content: "<p>x</p>" })).rejects.toMatchObject({
            statusCode: 409,
            message: expect.stringContaining("posts-106"),
        });
    });

    it.each(["users-1", "posts-1/../../x", "posts-"])(
        "refuses the key %s with a 409",
        async (key) => {
            await expect(put(key, { content: "<p>x</p>" })).rejects.toMatchObject({
                statusCode: 409,
            });
        },
    );
});
