import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { httpError, stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { assertForm } from "@joinery/forms/server/assertForm";
import { readForm } from "@joinery/forms/server/readForm";

const nitro = vi.hoisted(() => ({
    body: vi.fn(),
    assertChallenge: vi.fn(),
    sendMail: vi.fn(),
}));

// The `forms` layer's helpers reach this layer only as Nitro auto-imports
vi.stubGlobal("readForm", readForm);
vi.stubGlobal("assertForm", assertForm);
vi.stubGlobal("assertChallenge", nitro.assertChallenge);
stubNitro();
vi.stubGlobal("readBody", nitro.body);
vi.stubGlobal("getRequestHeader", () => "application/json");
vi.stubGlobal("useRuntimeConfig", () => ({ mail: { to: "consulta@marina.test" } }));
vi.stubGlobal("sendMail", nitro.sendMail);

const handler = (await import("./contact.post")).default as unknown as (
    event: unknown,
) => Promise<void>;

const VALID = {
    name: "Lucía Pérez",
    email: " lucia@ejemplo.es ",
    phone: "",
    message: "Me gustaría pedir cita.",
    consent: true,
    honeypot: "",
    token: "tok",
};

const sent = () => nitro.sendMail.mock.calls[0]?.[1] as Record<string, string> | undefined;

beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ now: new Date("2026-12-04T10:00:00Z") });
    nitro.body.mockResolvedValue(VALID);
    nitro.assertChallenge.mockResolvedValue(undefined);
    nitro.sendMail.mockResolvedValue(undefined);
});

afterEach(() => {
    vi.useRealTimers();
});

describe("POST /api/contact", () => {
    it("sends a valid message once to the practice's inbox, answering the trimmed sender", async () => {
        await handler({});

        expect(nitro.assertChallenge).toHaveBeenCalledWith({}, "tok");
        expect(nitro.sendMail).toHaveBeenCalledOnce();
        expect(sent()).toMatchObject({
            to: "consulta@marina.test",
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
        nitro.body.mockResolvedValue({ ...VALID, email: "", phone: "696 444 088", message: "" });

        await handler({});

        expect(sent()?.replyTo).toBeUndefined();
        expect(sent()?.text).toContain("Lucía Pérez, 696 444 088");
    });

    it("signs off with both ways back when the reader leaves an email and a phone", async () => {
        nitro.body.mockResolvedValue({ ...VALID, phone: "696 444 088" });

        await handler({});

        expect(sent()?.replyTo).toBe("lucia@ejemplo.es");
        expect(sent()?.text).toContain("Lucía Pérez, lucia@ejemplo.es, 696 444 088");
    });

    it("answers a filled honeypot like a reader, spending no verification and sending nothing", async () => {
        nitro.body.mockResolvedValue({ ...VALID, honeypot: "https://spam.test" });

        await expect(handler({})).resolves.toBeUndefined();
        expect(nitro.assertChallenge).not.toHaveBeenCalled();
        expect(nitro.sendMail).not.toHaveBeenCalled();
    });

    it("answers an invalid body 422 with each field's issue code and never calls Resend", async () => {
        nitro.body.mockResolvedValue({ ...VALID, phone: "6964", consent: false });

        await expect(handler({})).rejects.toMatchObject({
            statusCode: 422,
            data: [
                { name: "phone", message: "invalid" },
                { name: "consent", message: "required" },
            ],
        });
        expect(nitro.sendMail).not.toHaveBeenCalled();
    });

    it("caps every field on the server too, so a request that skips the form is still refused", async () => {
        nitro.body.mockResolvedValue({
            ...VALID,
            name: "a".repeat(246),
            message: "b".repeat(5001),
        });

        await expect(handler({})).rejects.toMatchObject({
            statusCode: 422,
            data: [
                { name: "name", message: "long" },
                { name: "message", message: "long" },
            ],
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
