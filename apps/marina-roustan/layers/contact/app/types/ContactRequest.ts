import type { FormRequest } from "@joinery/forms/shared/FormRequest";

export interface ContactRequest extends FormRequest {
    name: string;
    reach: string;
    message: string;
    consent: boolean;
}
