import { describe, expect, it } from "vitest";
import { commentBody, markerOf, median, ownComment, verdictOf, type Report } from "./compare.ts";

const report = (score: number, lcp: number, scriptBytes: number): Report => ({
    categories: { performance: { score } },
    audits: {
        "largest-contentful-paint": { numericValue: lcp },
        "resource-summary": {
            details: {
                items: [{ resourceType: "script", transferSize: scriptBytes, requestCount: 4 }],
            },
        },
    },
});

const rowOf = (body: string, metric: string): string =>
    body.split("\n").find((line) => line.startsWith(`| ${metric} |`)) ?? "";

describe("median", () => {
    it("ignores one outlier run instead of averaging it in", () => {
        expect(median([1200, 9000, 1300])).toBe(1300);
    });

    it("leaves the caller's array in run order", () => {
        const runs = [3, 1, 2];
        median(runs);

        expect(runs).toEqual([3, 1, 2]);
    });
});

describe("verdictOf", () => {
    it("calls a change below the noise floor even, whichever way it went", () => {
        expect(verdictOf(149, 150)).toBe("≈");
        expect(verdictOf(-149, 150)).toBe("≈");
    });

    it("flags a slower paint as worse and a faster one as better", () => {
        expect(verdictOf(400, 150)).toBe("🔺 worse");
        expect(verdictOf(-400, 150)).toBe("🟢 better");
    });

    it("reads a falling score as worse, since a higher score is the good direction", () => {
        expect(verdictOf(-10, 5, true)).toBe("🔺 worse");
        expect(verdictOf(10, 5, true)).toBe("🟢 better");
    });
});

describe("commentBody", () => {
    const body = commentBody({
        app: "Huella Legal",
        baseline: "https://baseline--huella.netlify.app",
        preview: "https://pr-7--huella.netlify.app",
        before: [report(0.9, 2000, 100_000), report(0.92, 2100, 100_000)],
        after: [report(0.7, 3000, 300_000), report(0.72, 3100, 300_000)],
    });

    it("starts with the app's marker, so the next run edits this comment instead of adding one", () => {
        expect(body.startsWith(markerOf("Huella Legal"))).toBe(true);
    });

    it("compares the medians of each side, flagging the regressions", () => {
        expect(rowOf(body, "Performance score")).toBe("| Performance score | 92 | 72 | 🔺 worse |");
        expect(rowOf(body, "Largest Contentful Paint")).toContain("🔺 worse");
        expect(rowOf(body, "JavaScript")).toContain("🔺 worse");
    });

    it("reads a resource type the page never loaded as zero rather than failing", () => {
        expect(rowOf(body, "Images")).toBe("| Images | 0.0 KB | 0.0 KB | ≈ |");
    });
});

describe("ownComment", () => {
    const marker = markerOf("Alba Tomico");

    it("finds this workflow's comment for the same app", () => {
        const comments = [
            { id: 1, author: "github-actions[bot]", body: `${markerOf("Huella Legal")}\n…` },
            { id: 2, author: "github-actions[bot]", body: `${marker}\n…` },
        ];

        expect(ownComment(comments, "Alba Tomico")?.id).toBe(2);
    });

    it("never edits a person's comment that quotes the marker", () => {
        expect(ownComment([{ id: 3, author: "someone", body: marker }], "Alba Tomico")).toBe(
            undefined,
        );
    });
});
