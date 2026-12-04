import type { ContactRequest } from "#layers/contact/shared/types/ContactRequest";
import { contactSchema, isEmail } from "#layers/contact/shared/schemas/contact";

const schema = contactSchema((issue) => issue);

export default defineEventHandler(async (event): Promise<void> => {
    const body = (await readBody<Partial<ContactRequest> | null>(event)) ?? {};

    if (body.honeypot) return;

    await assertChallenge(event, body.token);

    const { name, reach, message } = assertForm(schema, body);

    await sendMail(event, {
        to: useRuntimeConfig(event).mail.to,
        replyTo: isEmail(reach) ? reach : undefined,
        subject: `Contacto web: ${name}`,
        text: [
            message || "(Sin mensaje)",
            "",
            `— ${name}, ${reach}`,
            `Aceptó el uso de sus datos para responderle el ${new Date().toISOString()}.`,
        ].join("\n"),
    });
});

defineRouteMeta({
    openAPI: {
        tags: ["Forms"],
        summary: "Send a contact message to the practice",
        responses: {
            204: { description: "Sent, or silently dropped when the honeypot is filled" },
            403: { description: "The Turnstile challenge failed" },
            422: { description: "One `{ name, message }` per invalid field, under `data`" },
            502: { description: "Resend or Turnstile is unavailable" },
        },
    },
});
