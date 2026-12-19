import { describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { Refusal } from "../../shared/refusal.ts";

stubNitro();
vi.stubGlobal("useRuntimeConfig", () => ({ editor: { store: "" } }));

const { refusing, useStore } = await import("./editor.ts");

describe("editor server utils", () => {
    it("answers a broken rule with a 409 carrying the rule's own message", async () => {
        await expect(
            refusing(() => Promise.reject(new Refusal("posts-1 has no editable proposal."))),
        ).rejects.toMatchObject({ statusCode: 409, message: "posts-1 has no editable proposal." });
    });

    it("lets any other error through untouched, so it is never shown as a rule", async () => {
        const failure = new Error("EACCES");

        await expect(refusing(() => Promise.reject(failure))).rejects.toBe(failure);
    });

    it("refuses to open a store with no path rather than write somewhere unexpected", () => {
        expect(() => useStore({} as never)).toThrow(Refusal);
    });
});
