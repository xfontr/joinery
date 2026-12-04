import { contactSchema, isEmail } from "../../shared/schemas/contact";
import type { ContactRequest } from "../../shared/types/ContactRequest";
import { assertForm } from "../utils/assertForm";
import { sendMail } from "../utils/resend";
import { assertChallenge } from "../utils/turnstile";

export default defineEventHandler(async (event): Promise<void> => {
    const body = (await readBody<Partial<ContactRequest> | null>(event)) ?? {};

    if (body.honeypot) return;

    await assertChallenge(event, body.token);

    const { mail, public: config } = useRuntimeConfig(event);
    const schema = contactSchema((issue) => issue, config.forms.contact);
    const { name, reach, message } = assertForm(schema, body);

    await sendMail(event, {
        to: mail.to,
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
        summary: "Send a contact message to the site's inbox",
        responses: {
            204: { description: "Sent, or silently dropped when the honeypot is filled" },
            403: { description: "The Turnstile challenge failed" },
            422: { description: "One `{ name, message }` per invalid field, under `data`" },
            502: { description: "Resend or Turnstile is unavailable" },
        },
    },
});
