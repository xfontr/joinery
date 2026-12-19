import type { FormError } from "@nuxt/ui";
import { isValidPhoneNumber } from "libphonenumber-js/min";
import { consent, requiredText } from "@joinery/forms/schemas/fields";
import * as v from "valibot";

export type ContactIssue = "invalid" | "long" | "required" | "reach";

export type ContactError = FormError & { message: ContactIssue };

const MAX_NAME_LENGTH = 245;
const MAX_EMAIL_LENGTH = 254;
const MAX_PHONE_LENGTH = 32;
const MAX_MESSAGE_LENGTH = 5000;

const optionalText = (
    message: (issue: ContactIssue) => string,
    maxLength: number,
    valid: (value: string) => boolean,
) =>
    v.pipe(
        v.optional(v.string(), ""),
        v.trim(),
        v.maxLength(maxLength, () => message("long")),
        v.check(
            (value) => value === "" || valid(value),
            () => message("invalid"),
        ),
    );

export const contactSchema = (message: (issue: ContactIssue) => string) =>
    v.pipe(
        // Scoped to the fields, since on the outer pipe it would skip the check below on any issue
        v.config(
            v.object({
                name: requiredText(message, MAX_NAME_LENGTH),
                email: optionalText(message, MAX_EMAIL_LENGTH, (value) =>
                    v.is(v.pipe(v.string(), v.email()), value),
                ),
                phone: optionalText(message, MAX_PHONE_LENGTH, (value) =>
                    isValidPhoneNumber(value, "ES"),
                ),
                message: v.pipe(
                    v.string(),
                    v.trim(),
                    v.maxLength(MAX_MESSAGE_LENGTH, () => message("long")),
                ),
                consent: consent(message),
            }),
            { abortPipeEarly: true },
        ),
        v.forward(
            v.partialCheck(
                [["email"], ["phone"]],
                ({ email, phone }) => email !== "" || phone !== "",
                () => message("reach"),
            ),
            ["email"],
        ),
    );

export type Contact = v.InferOutput<ReturnType<typeof contactSchema>>;
