import type { FormRequest } from "@joinery/forms/shared/FormRequest";

export interface ContactRequest extends FormRequest {
    name: string;
    email: string;
    phone: string;
    message: string;
    consent: boolean;
}
