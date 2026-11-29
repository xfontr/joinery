import { useFormPost } from "#layers/forms/app/composables/useFormPost";
import type { SubscriptionError } from "#layers/newsletter/shared/schemas/subscription";
import type { NewsletterRequest } from "#layers/newsletter/shared/types/NewsletterRequest";

export const useNewsletter = () =>
    useFormPost<NewsletterRequest, SubscriptionError>("/api/newsletter");
