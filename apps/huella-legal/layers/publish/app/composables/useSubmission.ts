import { useFormPost } from "#layers/forms/app/composables/useFormPost";
import type { SubmissionError } from "#layers/publish/shared/schemas/submission";
import type { SubmissionRequest } from "#layers/publish/app/types/SubmissionRequest";

export const useSubmission = () =>
    useFormPost<SubmissionRequest, SubmissionError>("/api/submissions", { multipart: true });
