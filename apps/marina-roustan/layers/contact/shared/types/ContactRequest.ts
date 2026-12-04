export interface ContactRequest extends FormRequest {
    name: string;
    reach: string;
    message: string;
    consent: boolean;
}
