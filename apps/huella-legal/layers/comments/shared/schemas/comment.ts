import type { FormError } from "@nuxt/ui";
import { consent, email, requiredText } from "@joinery/forms/schemas/fields";
import * as v from "valibot";

export type CommentIssue = "invalid" | "long" | "required";

export type CommentError = FormError & { message: CommentIssue };

export const MAX_COMMENT_LENGTH = 5000;

// WordPress's own column widths, which it would refuse past with a bare 400
const MAX_NAME_LENGTH = 245;
const MAX_EMAIL_LENGTH = 100;

type Message = (issue: CommentIssue) => string;

const id = (message: Message) =>
    v.pipe(
        v.string(() => message("invalid")),
        v.regex(/^\d+$/, () => message("invalid")),
    );

const fields = (message: Message) => ({
    name: requiredText(message, MAX_NAME_LENGTH),
    email: v.pipe(
        email(message),
        v.maxLength(MAX_EMAIL_LENGTH, () => message("long")),
    ),
    content: requiredText(message, MAX_COMMENT_LENGTH),
    consent: consent(message),
});

/** What the reader types: the form validates this. */
export const commentSchema = (message: Message) =>
    v.config(v.object(fields(message)), { abortPipeEarly: true });

/** What the server accepts: the reader's fields, the article, and the comment it replies to. */
export const newCommentSchema = (message: Message) =>
    v.config(v.object({ ...fields(message), post: id(message), parent: id(message) }), {
        abortPipeEarly: true,
    });

export type CommentFields = v.InferOutput<ReturnType<typeof commentSchema>>;

export type NewComment = v.InferOutput<ReturnType<typeof newCommentSchema>>;
