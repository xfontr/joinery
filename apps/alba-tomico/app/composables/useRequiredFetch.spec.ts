import { serveEndpoint, withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { describe, expect, it } from "vitest";
import { useRequiredFetch } from "./useRequiredFetch";

describe("useRequiredFetch", () => {
    it.each([404, 502])(
        "fails the page with the route's own %i, so a missing genre is a 404 and not a 500",
        async (status) => {
            serveEndpoint("/api/genres/work", () => new Response("", { status }));

            await expect(
                withSetup(() => useRequiredFetch("/api/genres/work")),
            ).rejects.toMatchObject({ status, fatal: true });
        },
    );
});
