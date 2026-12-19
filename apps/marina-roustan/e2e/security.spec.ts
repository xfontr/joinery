import { expect, test } from "@joinery/configs/playwright/utils/test";

test(
    "every page carries the headers that stop framing, sniffing and a downgrade to HTTP",
    { tag: "@any-width" },
    async ({ request }) => {
        for (const path of ["/", "/metodo-gafa/"]) {
            const headers = (await request.get(path)).headers();

            expect(headers["strict-transport-security"]).toBe("max-age=31536000");
            expect(headers["x-content-type-options"]).toBe("nosniff");
            expect(headers["x-frame-options"]).toBe("DENY");
            expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
        }
    },
);
