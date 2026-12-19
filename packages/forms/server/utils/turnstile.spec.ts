import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";

const nitro = vi.hoisted(() => ({ verify: vi.fn() }));

vi.stubGlobal("verifyTurnstileToken", nitro.verify);
stubNitro();

const { assertChallenge } = await import("./turnstile");

const rejected = (statusCode: number, data: unknown) =>
    Object.assign(new Error("fetch failed"), { statusCode, data });

const refused = (code: string) => ({ success: false, "error-codes": [code] });

beforeEach(() => {
    vi.clearAllMocks();
    nitro.verify.mockResolvedValue({ success: true, "error-codes": [] });
});

describe("assertChallenge", () => {
    it("verifies the token against the request it came with", async () => {
        const event = {} as never;

        await expect(assertChallenge(event, "tok")).resolves.toBeUndefined();

        expect(nitro.verify).toHaveBeenCalledWith("tok", event);
    });

    it("leaves a missing token for Cloudflare to refuse, rather than sending `undefined`", async () => {
        nitro.verify.mockResolvedValue(refused("missing-input-response"));

        await expect(assertChallenge({} as never, undefined)).rejects.toMatchObject({
            statusCode: 403,
        });
        expect(nitro.verify).toHaveBeenCalledWith("", {});
    });

    it.each(["invalid-input-response", "internal-error", "a-new-code"])(
        "refuses %s with a 403 carrying Cloudflare's answer, never parsing the code",
        async (code) => {
            nitro.verify.mockResolvedValue(refused(code));

            await expect(assertChallenge({} as never, "tok")).rejects.toMatchObject({
                statusCode: 403,
                cause: refused(code),
            });
        },
    );

    it("refuses a token rejected with a 400 as a 403, not an outage", async () => {
        nitro.verify.mockRejectedValue(rejected(400, refused("invalid-input-response")));

        await expect(assertChallenge({} as never, "tok")).rejects.toMatchObject({
            statusCode: 403,
            cause: refused("invalid-input-response"),
        });
    });

    it.each(["missing-input-secret", "invalid-input-secret"])(
        "fails %s as a 500, so a wrong secret is logged instead of blamed on the reader",
        async (code) => {
            nitro.verify.mockRejectedValue(rejected(400, refused(code)));

            await expect(assertChallenge({} as never, "tok")).rejects.toMatchObject({
                statusCode: 500,
            });
        },
    );

    it.each([
        ["a network failure", new Error("ECONNRESET")],
        ["a 5xx page that is not siteverify's JSON", rejected(503, "<html>Service Unavailable")],
    ])("answers %s with a 502, keeping the cause", async (_, cause) => {
        nitro.verify.mockRejectedValue(cause);

        await expect(assertChallenge({} as never, "tok")).rejects.toMatchObject({
            statusCode: 502,
            cause,
        });
    });
});
