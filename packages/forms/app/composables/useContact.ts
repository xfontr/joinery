import type { ContactError } from "../../shared/schemas/contact";
import type { ContactRequest } from "../../shared/types/ContactRequest";
import { useFormPost } from "./useFormPost";

export const useContact = () => useFormPost<ContactRequest, ContactError>("/api/contact");
