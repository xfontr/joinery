/** A PR's issue comment, reduced to what deciding whether to edit it needs. */
export interface Comment {
    id: number;
    author: string;
    body: string;
}

const BOT = "github-actions[bot]";

/** The comments a workflow left under `marker`, never a person's that quotes it. */
export const ownComments = (comments: Comment[], marker: string): Comment[] =>
    comments.filter((comment) => comment.author === BOT && comment.body.startsWith(marker));
