import { useFormPost } from "#layers/forms/app/composables/useFormPost";
import type { ContactError } from "#layers/contact/shared/schemas/contact";
import type { ContactRequest } from "#layers/contact/shared/types/ContactRequest";

export const useContact = () => useFormPost<ContactRequest, ContactError>("/api/contact");
