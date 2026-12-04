import type { FormRequest } from "@joinery/forms/shared/FormRequest";

export interface NewsletterRequest extends FormRequest {
    email: string;
}
