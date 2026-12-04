import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { httpError, stubNitro } from "@joinery/configs/vitest/utils/nitro";

const nitro = vi.hoisted(() => ({
    body: vi.fn(),
    assertChallenge: vi.fn(),
    sendMail: vi.fn(),
    contact: { acceptsPhone: true, requiresMessage: false },
}));

vi.mock("../utils/turnstile", () => ({ assertChallenge: nitro.assertChallenge }));
vi.mock("../utils/resend", () => ({ sendMail: nitro.sendMail }));

stubNitro();
vi.stubGlobal("readBody", nitro.body);
vi.stubGlobal("useRuntimeConfig", () => ({
    mail: { to: "consulta@sitio.test" },
    public: { forms: { contact: nitro.contact } },
}));
vi.stubGlobal("defineRouteMeta", () => undefined);

const handler = (await import("./contact.post")).default as unknown as (
    event: unknown,
) => Promise<void>;

const VALID = {
    name: "Lucía Pérez",
    reach: " lucia@ejemplo.es ",
    message: "Me gustaría pedir cita.",
    consent: true,
    honeypot: "",
    token: "tok",
};

const sent = () => nitro.sendMail.mock.calls[0]?.[1] as Record<string, string> | undefined;

beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ now: new Date("2026-12-04T10:00:00Z") });
    nitro.contact = { acceptsPhone: true, requiresMessage: false };
    nitro.body.mockResolvedValue(VALID);
    nitro.assertChallenge.mockResolvedValue(undefined);
    nitro.sendMail.mockResolvedValue(undefined);
});

afterEach(() => {
    vi.useRealTimers();
});

describe("POST /api/contact", () => {
    it("sends a valid message once to the site's inbox, answering the trimmed sender", async () => {
        await handler({});

        expect(nitro.assertChallenge).toHaveBeenCalledWith({}, "tok");
        expect(nitro.sendMail).toHaveBeenCalledOnce();
        expect(sent()).toMatchObject({
            to: "consulta@sitio.test",
            replyTo: "lucia@ejemplo.es",
            subject: "Contacto web: Lucía Pérez",
        });
        expect(sent()?.text).toContain("Me gustaría pedir cita.");
        expect(sent()?.text).toContain("Lucía Pérez, lucia@ejemplo.es");
    });

    it("records in the email when the sender gave consent", async () => {
        await handler({});

        expect(sent()?.text).toContain("2026-12-04T10:00:00.000Z");
    });

    it("sends a phone-only enquiry with the number in the body and no Reply-To", async () => {
        nitro.body.mockResolvedValue({ ...VALID, reach: "696 444 088", message: "" });

        await handler({});

        expect(sent()?.replyTo).toBeUndefined();
        expect(sent()?.text).toContain("Lucía Pérez, 696 444 088");
    });

    it("validates against the site's own settings, so an email-only site refuses a phone", async () => {
        nitro.contact = { acceptsPhone: false, requiresMessage: true };
        nitro.body.mockResolvedValue({ ...VALID, reach: "696 444 088", message: "" });

        await expect(handler({})).rejects.toMatchObject({
            statusCode: 422,
            data: [
                { name: "reach", message: "invalid" },
                { name: "message", message: "required" },
            ],
        });
        expect(nitro.sendMail).not.toHaveBeenCalled();
    });

    it("answers a filled honeypot like a reader, spending no verification and sending nothing", async () => {
        nitro.body.mockResolvedValue({ ...VALID, honeypot: "https://spam.test" });

        await expect(handler({})).resolves.toBeUndefined();
        expect(nitro.assertChallenge).not.toHaveBeenCalled();
        expect(nitro.sendMail).not.toHaveBeenCalled();
    });

    it("caps every field on the server too, so a request that skips the form is still refused", async () => {
        nitro.body.mockResolvedValue({ ...VALID, name: "a".repeat(246) });

        await expect(handler({})).rejects.toMatchObject({
            statusCode: 422,
            data: [{ name: "name", message: "long" }],
        });
    });

    it("treats an empty body as missing fields, not a crash", async () => {
        nitro.body.mockResolvedValue(undefined);

        await expect(handler({})).rejects.toMatchObject({ statusCode: 422 });
        expect(nitro.sendMail).not.toHaveBeenCalled();
    });

    it("keeps the challenge's status, so a failed token is a 403 and nothing is sent", async () => {
        nitro.assertChallenge.mockRejectedValue(httpError({ statusCode: 403 }));

        await expect(handler({})).rejects.toMatchObject({ statusCode: 403 });
        expect(nitro.sendMail).not.toHaveBeenCalled();
    });

    it("keeps the mail's status, so a failed send is a 502", async () => {
        nitro.sendMail.mockRejectedValue(httpError({ statusCode: 502 }));

        await expect(handler({})).rejects.toMatchObject({ statusCode: 502 });
    });
});
