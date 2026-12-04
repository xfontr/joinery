import type { FormRequest } from "@joinery/forms/types/FormRequest";

export interface NewsletterRequest extends FormRequest {
    email: string;
}
