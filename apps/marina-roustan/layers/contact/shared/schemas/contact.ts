import type { FormError } from "@nuxt/ui";
import { isValidPhoneNumber } from "libphonenumber-js/min";
import * as v from "valibot";

export type ContactIssue = "invalid" | "long" | "required";

export type ContactError = FormError & { message: ContactIssue };

const MAX_NAME_LENGTH = 245;
const MAX_REACH_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

export const isEmail = (value: string): boolean => v.is(v.pipe(v.string(), v.email()), value);

const required = (message: (issue: ContactIssue) => string, maxLength: number) =>
    v.pipe(
        v.string(() => message("required")),
        v.trim(),
        v.nonEmpty(() => message("required")),
        v.maxLength(maxLength, () => message("long")),
    );

export const contactSchema = (message: (issue: ContactIssue) => string) =>
    v.config(
        v.object({
            name: required(message, MAX_NAME_LENGTH),
            reach: v.pipe(
                required(message, MAX_REACH_LENGTH),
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
            // A boolean that must be true, not `literal(true)`, so a checkbox's state fits the input
            consent: v.pipe(
                v.boolean(() => message("required")),
                v.value(true, () => message("required")),
            ),
        }),
        { abortPipeEarly: true },
    );

export type Contact = v.InferOutput<ReturnType<typeof contactSchema>>;
