import type { FormError } from "@nuxt/ui";
import { consent, email, requiredText } from "@joinery/forms/schemas/fields";
import * as v from "valibot";

export type ContactIssue = "invalid" | "long" | "required";

export type ContactError = FormError & { message: ContactIssue };

const MAX_NAME_LENGTH = 245;
const MAX_MESSAGE_LENGTH = 5000;

export const contactSchema = (message: (issue: ContactIssue) => string) =>
    v.config(
        v.object({
            name: requiredText(message, MAX_NAME_LENGTH),
            email: email(message),
            message: requiredText(message, MAX_MESSAGE_LENGTH),
            consent: consent(message),
        }),
        { abortPipeEarly: true },
    );

export type Contact = v.InferOutput<ReturnType<typeof contactSchema>>;
