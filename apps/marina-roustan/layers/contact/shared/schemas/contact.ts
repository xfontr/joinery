import type { FormError } from "@nuxt/ui";
import { isValidPhoneNumber } from "libphonenumber-js/min";
import { consent, requiredText } from "@joinery/forms/schemas/fields";
import * as v from "valibot";

export type ContactIssue = "invalid" | "long" | "required";

export type ContactError = FormError & { message: ContactIssue };

const MAX_NAME_LENGTH = 245;
const MAX_REACH_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

export const isEmail = (value: string): boolean => v.is(v.pipe(v.string(), v.email()), value);

export const contactSchema = (message: (issue: ContactIssue) => string) =>
    v.config(
        v.object({
            name: requiredText(message, MAX_NAME_LENGTH),
            reach: v.pipe(
                requiredText(message, MAX_REACH_LENGTH),
                v.check(
                    (value) => isEmail(value) || isValidPhoneNumber(value, "ES"),
                    () => message("invalid"),
                ),
            ),
            message: v.pipe(
                v.string(),
                v.trim(),
                v.maxLength(MAX_MESSAGE_LENGTH, () => message("long")),
            ),
            consent: consent(message),
        }),
        { abortPipeEarly: true },
    );

export type Contact = v.InferOutput<ReturnType<typeof contactSchema>>;
