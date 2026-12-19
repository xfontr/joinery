import type { FormError } from "@nuxt/ui";
import { email } from "@joinery/forms/schemas/fields";
import * as v from "valibot";

export type SubscriptionIssue = "invalid" | "required" | "rejected";

export type SubscriptionError = FormError & { message: SubscriptionIssue };

export const subscriptionSchema = (message: (issue: SubscriptionIssue) => string) =>
    v.config(
        v.object({
            email: email(message),
        }),
        { abortPipeEarly: true },
    );

export type Subscription = v.InferOutput<ReturnType<typeof subscriptionSchema>>;
