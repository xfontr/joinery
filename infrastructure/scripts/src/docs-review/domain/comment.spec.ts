import { describe, expect, it } from "vitest";
import type { Comment } from "../../shared/domain/comments.ts";
import { MARKER, planComment } from "./comment.ts";

const FINDINGS = "### Possible documentation drift\n\n- README lists a removed flag";

const marked = (id: number): Comment => ({
    id,
    author: "github-actions[bot]",
    body: `${MARKER}\nold findings`,
});

describe("planComment", () => {
    it("clears every marked comment once the review finds no drift", () => {
        expect(planComment("NO_DOCUMENTATION_DRIFT\n", [marked(1), marked(2)])).toEqual({
            kind: "clear",
            ids: [1, 2],
        });
    });

    it("edits the first marked comment and deletes the rest, so the PR holds one", () => {
        expect(planComment(FINDINGS, [marked(1), marked(2)])).toMatchObject({
            kind: "post",
            update: 1,
            remove: [2],
        });
    });

    it("posts a new comment carrying the marker when none exists yet", () => {
        const plan = planComment(FINDINGS, []);

        expect(plan).toMatchObject({ kind: "post", update: undefined, remove: [] });
        expect(plan.kind === "post" && plan.body.startsWith(MARKER)).toBe(true);
    });

    it("never touches a person's comment that quotes the marker", () => {
        const quoted: Comment = { id: 9, author: "someone", body: MARKER };

        expect(planComment("NO_DOCUMENTATION_DRIFT", [quoted])).toEqual({ kind: "clear", ids: [] });
    });

    it("posts nothing when the model answers in an unexpected shape", () => {
        expect(planComment("Sure! Here is my review:", [marked(1)])).toEqual({ kind: "malformed" });
    });
});
