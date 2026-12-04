import { useFormPost } from "@joinery/forms/composables/useFormPost";
import type { SubscriptionError } from "#layers/newsletter/shared/schemas/subscription";
import type { NewsletterRequest } from "#layers/newsletter/shared/types/NewsletterRequest";

export const useNewsletter = () =>
    useFormPost<NewsletterRequest, SubscriptionError>("/api/newsletter");
