import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { describe, expect, it, vi } from "vitest";

const storage = vi.hoisted(() => ({ getItemRaw: vi.fn() }));

stubNitro();
vi.stubGlobal("useStorage", () => storage);

const handler = (await import("./renditions")).default as unknown as (event: {
    path: string;
}) => Promise<unknown>;

describe("renditions middleware", () => {
    it("leaves a built site's renditions alone, since outside dev they are files from the build", async () => {
        await handler({ path: "/_ipx/f_webp&s_240x300/https://example.test/a.jpg" });

        expect(storage.getItemRaw).not.toHaveBeenCalled();
    });
});
