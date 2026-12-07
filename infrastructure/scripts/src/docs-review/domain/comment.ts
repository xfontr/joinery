export const MARKER = "<!-- focused-doc-review -->";

const NO_DRIFT = "NO_DOCUMENTATION_DRIFT";
const FINDINGS_HEADING = "### Possible documentation drift";
const BOT = "github-actions[bot]";

export interface Comment {
    id: number;
    author: string;
    body: string;
}

export type Plan =
    | { kind: "clear"; ids: number[] }
    | { kind: "malformed" }
    | { kind: "post"; body: string; update: number | undefined; remove: number[] };

/** What one review answer does to the PR: one marked comment at most, gone when nothing drifts. */
export const planComment = (response: string, comments: Comment[]): Plan => {
    const ids = comments
        .filter((comment) => comment.author === BOT && comment.body.includes(MARKER))
        .map((comment) => comment.id);
    const answer = response.trim();

    if (answer === NO_DRIFT) return { kind: "clear", ids };
    if (!answer.startsWith(FINDINGS_HEADING)) return { kind: "malformed" };

    const [update, ...remove] = ids;
    return { kind: "post", body: `${MARKER}\n${answer}`, update, remove };
};

export const RESOLVED_BODY = `${MARKER}\nResolved: no documentation drift detected for this revision.`;
