import { contactSchema } from "#layers/contact/shared/schemas/contact";

const schema = contactSchema((issue) => issue);

export default defineEventHandler(async (event): Promise<void> => {
    const contact = await readForm(event, schema);

    if (!contact) return;

    const { name, email, phone, message } = contact;

    await sendMail(event, {
        to: useRuntimeConfig(event).mail.to,
        replyTo: email || undefined,
        subject: `Contacto web: ${name}`,
        text: [
            message || "(Sin mensaje)",
            "",
            `— ${[name, email, phone].filter(Boolean).join(", ")}`,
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
