import type { Comment } from "../../shared/domain/comments.ts";

interface ResourceItem {
    resourceType: string;
    transferSize: number;
    requestCount: number;
}

/** The slice of a Lighthouse JSON report this comparison reads. */
export interface Report {
    categories: { performance: { score: number | null } };
    audits: Record<string, { numericValue?: number; details?: { items?: ResourceItem[] } }>;
}

interface Metric {
    name: string;
    get: (report: Report) => number;
    show: (value: number) => string;
    /** The smallest change worth flagging: below it, runs of the same build differ by as much. */
    min: number;
    higherIsBetter?: boolean;
}

const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`;
const ms = (value: number): string => `${Math.round(value)} ms`;
const numeric = (report: Report, audit: string): number => report.audits[audit]?.numericValue ?? 0;
const resource =
    (type: string, field: "transferSize" | "requestCount") =>
    (report: Report): number =>
        report.audits["resource-summary"]?.details?.items?.find(
            (item) => item.resourceType === type,
        )?.[field] ?? 0;

const METRICS: Metric[] = [
    {
        name: "Performance score",
        get: (report) => (report.categories.performance.score ?? 0) * 100,
        show: (value) => `${Math.round(value)}`,
        min: 5,
        higherIsBetter: true,
    },
    {
        name: "Largest Contentful Paint",
        get: (report) => numeric(report, "largest-contentful-paint"),
        show: ms,
        min: 150,
    },
    {
        name: "Total Blocking Time",
        get: (report) => numeric(report, "total-blocking-time"),
        show: ms,
        min: 50,
    },
    {
        name: "Cumulative Layout Shift",
        get: (report) => numeric(report, "cumulative-layout-shift"),
        show: (value) => value.toFixed(3),
        min: 0.02,
    },
    { name: "JavaScript", get: resource("script", "transferSize"), show: kb, min: 1024 },
    { name: "CSS", get: resource("stylesheet", "transferSize"), show: kb, min: 1024 },
    { name: "Images", get: resource("image", "transferSize"), show: kb, min: 1024 },
    { name: "Total transfer", get: resource("total", "transferSize"), show: kb, min: 2048 },
    { name: "Requests", get: resource("total", "requestCount"), show: String, min: 1 },
];

/** The upper middle on an even count, so two runs never average into a value neither measured. */
export const median = (values: number[]): number =>
    [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

export type Verdict = "≈" | "🔺 worse" | "🟢 better";

export const verdictOf = (delta: number, min: number, higherIsBetter = false): Verdict => {
    if (Math.abs(delta) < min) return "≈";
    return higherIsBetter === delta < 0 ? "🔺 worse" : "🟢 better";
};

export const markerOf = (app: string): string => `<!-- lighthouse:${app} -->`;

export interface Comparison {
    app: string;
    baseline: string;
    preview: string;
    before: Report[];
    after: Report[];
}

export const commentBody = ({ app, baseline, preview, before, after }: Comparison): string => {
    const rows = METRICS.map(({ name, get, show, min, higherIsBetter }) => {
        const a = median(before.map(get));
        const b = median(after.map(get));
        return `| ${name} | ${show(a)} | ${show(b)} | ${verdictOf(b - a, min, higherIsBetter)} |`;
    });

    return [
        markerOf(app),
        `**Lighthouse: ${app}**, home page, median of ${after.length} mobile runs`,
        "",
        `| Metric | [master](${baseline}) | [this PR](${preview}) | Change |`,
        "| --- | --- | --- | --- |",
        ...rows,
    ].join("\n");
};

/** The comment an earlier run of this workflow left for the same app, if any. */
export const ownComment = (comments: Comment[], app: string): Comment | undefined =>
    comments.find(
        (comment) =>
            comment.author === "github-actions[bot]" && comment.body.startsWith(markerOf(app)),
    );
