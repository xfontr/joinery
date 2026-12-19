import { contactSchema } from "#layers/contact/shared/schemas/contact";

const schema = contactSchema((issue) => issue);

export default defineEventHandler(async (event): Promise<void> => {
    const contact = await readForm(event, schema);

    if (!contact) return;

    const { name, email, message } = contact;

    await sendMail(event, {
        to: useRuntimeConfig(event).mail.to,
        replyTo: email,
        subject: `Contacto: ${name}`,
        text: `${message}\n\n— ${name} <${email}>`,
    });
});

defineRouteMeta({
    openAPI: {
        tags: ["Forms"],
        summary: "Send a contact message to the editors",
        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        type: "object",
                        required: ["name", "email", "message", "consent", "token"],
                        properties: {
                            name: { type: "string" },
                            email: { type: "string", format: "email" },
                            message: { type: "string" },
                            consent: { type: "boolean", const: true },
                            token: { type: "string", description: "A Turnstile token" },
                            honeypot: { type: "string", description: "Left empty" },
                        },
                    },
                },
            },
        },
        responses: {
            204: { description: "Sent, or silently dropped when the honeypot is filled" },
            403: { description: "The Turnstile challenge failed" },
            422: { description: "One `{ name, message }` per invalid field, under `data`" },
            502: { description: "Resend or Turnstile is unavailable" },
        },
    },
});
