import { describe, expect, it } from "vitest";
import type { ItemState } from "../../../../../../shared/types/ItemState.ts";
import { onMocks, type RouteEvent } from "../../../../../testing/routes.ts";

const OPEN = "0002-limpiar-encabezados";

const mocks = onMocks();

const handler = (await import("./[action].post.ts")).default as unknown as (
    event: RouteEvent,
) => Promise<unknown>;

const act = (key: string, action: string) => handler({ params: { id: OPEN, key, action } });

const state = async (key: "posts-101" | "posts-102" | "posts-103" | "posts-105") =>
    (await mocks.store().readItem(OPEN, key))?.state;

describe("POST /api/changesets/:id/items/:key/:action", () => {
    it.each([
        ["posts-103", "seen", { level: "seen" }],
        ["posts-102", "confirm", { level: "confirmed" }],
        ["posts-101", "unconfirm", { level: "seen" }],
        ["posts-102", "reject", { level: "seen", rejected: true }],
    ] satisfies ["posts-101" | "posts-102" | "posts-103", string, ItemState][])(
        "moves %s on %s",
        async (key, action, expected) => {
            await act(key, action);

            expect(await state(key)).toEqual(expected);
        },
    );

    it("puts a rejected article back on unreject", async () => {
        await act("posts-102", "reject");
        await act("posts-102", "unreject");

        expect((await state("posts-102"))?.rejected).toBeFalsy();
    });

    it("writes the proposal to WordPress on apply, and the base back on restore", async () => {
        const item = (await mocks.store().readItem(OPEN, "posts-101"))!;

        await act("posts-101", "apply");
        expect(mocks.live("posts-101")).toBe(item.proposal!.content);

        await act("posts-101", "restore");
        expect(mocks.live("posts-101")).toBe(item.base.content);
    });

    it("checks without writing on dry-run", async () => {
        const live = mocks.live("posts-101");

        await act("posts-101", "dry-run");

        expect(mocks.live("posts-101")).toBe(live);
        expect((await state("posts-101"))?.applied).toBeUndefined();
    });

    it("refuses with a 409 an apply over a WordPress edit, flagging it, until a re-pull", async () => {
        await expect(act("posts-105", "apply")).rejects.toMatchObject({
            statusCode: 409,
            message: "Changed in WordPress since pull, re-pull.",
        });
        expect((await state("posts-105"))?.drift).toBe(true);

        await act("posts-105", "repull");

        expect((await mocks.store().readItem(OPEN, "posts-105"))?.base.content).toBe(
            mocks.live("posts-105"),
        );
        expect((await state("posts-105"))?.drift).toBeFalsy();
    });

    it("answers 404 for an action it doesn't know", async () => {
        await expect(act("posts-101", "publish")).rejects.toMatchObject({ statusCode: 404 });
    });

    it.each(["users-1", "posts-1/../../x"])("refuses the key %s with a 409", async (key) => {
        await expect(act(key, "confirm")).rejects.toMatchObject({ statusCode: 409 });
    });

    it("refuses an id that could walk out of the store", async () => {
        await expect(
            handler({ params: { id: "..", key: "posts-101", action: "confirm" } }),
        ).rejects.toMatchObject({ statusCode: 409 });
    });
});
