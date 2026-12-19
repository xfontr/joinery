import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { httpError, stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { assertForm } from "@joinery/forms/server/assertForm";
import { readForm } from "@joinery/forms/server/readForm";

const INBOX = "direccion@testimonios.test";
const NOW = "2026-12-11T10:00:00.000Z";

const { readBody, assertChallenge, sendMail } = vi.hoisted(() => ({
    readBody: vi.fn(),
    assertChallenge: vi.fn(),
    sendMail: vi.fn(),
}));

// Nitro auto-imports these; the `forms` layer's two parsers run for real
stubNitro();
Object.entries({ readForm, assertForm, readBody, assertChallenge, sendMail }).forEach(
    ([name, value]) => vi.stubGlobal(name, value),
);
// Every request here is JSON, so `readForm` never takes its multipart branch
vi.stubGlobal("getRequestHeader", () => "application/json");
vi.stubGlobal("useRuntimeConfig", () => ({ mail: { to: INBOX } }));

const { default: handle } = (await import("./contact.post")) as unknown as {
    default: (event: unknown) => Promise<void>;
};

const body = (change: Record<string, unknown> = {}) => ({
    name: "Jordi Puig",
    email: " jordi@ejemplo.es ",
    message: "Quisiera aparecer en el próximo volumen.",
    consent: true,
    honeypot: "",
    token: "tok",
    ...change,
});

const mail = () => sendMail.mock.calls[0]?.[1] as Record<string, string> | undefined;

beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ now: new Date(NOW) });
    readBody.mockResolvedValue(body());
    assertChallenge.mockResolvedValue(undefined);
    sendMail.mockResolvedValue(undefined);
});

afterAll(() => {
    vi.useRealTimers();
});

describe("POST /api/contact", () => {
    it("mails a checked message once to the publisher, answering the trimmed sender and noting consent", async () => {
        await handle({});

        expect(assertChallenge).toHaveBeenCalledWith({}, "tok");
        expect(sendMail).toHaveBeenCalledOnce();
        expect(mail()).toMatchObject({
            to: INBOX,
            replyTo: "jordi@ejemplo.es",
            subject: "Contacto web: Jordi Puig",
        });
        for (const line of ["Quisiera aparecer", "Jordi Puig, jordi@ejemplo.es", NOW])
            expect(mail()?.text).toContain(line);
    });

    it("drops a filled honeypot quietly, spending no verification and sending nothing", async () => {
        readBody.mockResolvedValue(body({ honeypot: "https://spam.test" }));

        await expect(handle({})).resolves.toBeUndefined();
        expect(assertChallenge).not.toHaveBeenCalled();
        expect(sendMail).not.toHaveBeenCalled();
    });

    it.each([
        [
            "a bad email and no consent",
            body({ email: "jordi@", consent: false }),
            [
                { name: "email", message: "invalid" },
                { name: "consent", message: "required" },
            ],
        ],
        [
            "fields past their caps, from a request that skips the form",
            body({ name: "a".repeat(246), message: "b".repeat(5001) }),
            [
                { name: "name", message: "long" },
                { name: "message", message: "long" },
            ],
        ],
        ["an empty body", undefined, expect.any(Array)],
    ])("answers %s with a 422 per field and never mails", async (_, sent, data) => {
        readBody.mockResolvedValue(sent);

        await expect(handle({})).rejects.toMatchObject({ statusCode: 422, data });
        expect(sendMail).not.toHaveBeenCalled();
    });

    it.each([
        ["the challenge", assertChallenge, 403],
        ["Resend", sendMail, 502],
    ])("keeps the status when %s refuses", async (_, refuses, statusCode) => {
        refuses.mockRejectedValue(httpError({ statusCode }));

        await expect(handle({})).rejects.toMatchObject({ statusCode });
    });
});
