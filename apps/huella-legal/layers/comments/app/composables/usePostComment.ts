import { useFormPost } from "#layers/forms/app/composables/useFormPost";
import type { CommentError } from "#layers/comments/shared/schemas/comment";
import type { CommentRequest } from "#layers/comments/shared/types/CommentRequest";

export type PostCommentFailure = "closed" | "duplicate" | "flood" | "unavailable";

const FAILURES: Partial<Record<number, PostCommentFailure>> = {
    409: "duplicate",
    410: "closed",
    429: "flood",
};

export const usePostComment = () =>
    useFormPost<CommentRequest, CommentError, PostCommentFailure>("/api/comments", {
        failures: FAILURES,
    });
