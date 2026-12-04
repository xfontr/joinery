import type { FormRequest } from "@joinery/forms/shared/FormRequest";
import type { SUBMISSION_KINDS } from "#layers/publish/shared/schemas/submission";

export interface SubmissionRequest extends FormRequest {
    name: string;
    email: string;
    kind: (typeof SUBMISSION_KINDS)[number];
    title: string;
    summary: string;
    file?: File | null;
    consent: boolean;
}
