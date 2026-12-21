import type { SnapshotIssue } from "./snapshot.ts";

/** Mirrors `ticketStatus` and `dropPlan` in apps/developer-portal/layers/workflows/shared/ticket.ts; change both together. */
export type TicketStatus =
    "waiting-on-you" | "ready" | "in-flight" | "blocked" | "done" | "dropped";

export const ticketStatus = (issue: SnapshotIssue): TicketStatus => {
    if (issue.state === "closed") return issue.reason === "not_planned" ? "dropped" : "done";
    if (issue.branch || issue.pr || issue.activity.length > 0) return "in-flight";
    if (issue.blockedBy.some(({ open }) => open)) return "blocked";
    return issue.owner ? "waiting-on-you" : "ready";
};

const UNTOUCHED: ReadonlySet<TicketStatus> = new Set(["ready", "blocked", "waiting-on-you"]);

/** The tickets a dropped project closes, and the ones it leaves because work on them started or ended. */
export const dropPlan = (
    issues: SnapshotIssue[],
): { close: SnapshotIssue[]; keep: SnapshotIssue[] } => ({
    close: issues.filter((issue) => UNTOUCHED.has(ticketStatus(issue))),
    keep: issues.filter((issue) => !UNTOUCHED.has(ticketStatus(issue))),
});

/** How many open tickets wait on each one, directly or through a chain of blocked-by links. */
export const unblockCounts = (issues: SnapshotIssue[]): Map<number, number> => {
    const waiting = new Map<number, number[]>();

    for (const issue of issues) {
        if (issue.state !== "open") continue;

        for (const blocker of issue.blockedBy) {
            if (blocker.open) {
                waiting.set(blocker.number, [...(waiting.get(blocker.number) ?? []), issue.number]);
            }
        }
    }

    return new Map(
        issues.map((issue) => {
            const seen = new Set<number>();
            const queue = [...(waiting.get(issue.number) ?? [])];

            for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
                if (seen.has(next)) continue;
                seen.add(next);
                queue.push(...(waiting.get(next) ?? []));
            }

            return [issue.number, seen.size];
        }),
    );
};

const SECTIONS = [
    ["waiting-on-you", "Waiting on you"],
    ["ready", "Ready"],
    ["in-flight", "In flight"],
    ["blocked", "Blocked"],
] as const;

const HEADINGS = Object.fromEntries(SECTIONS) as Record<QueueGroup["status"], string>;

/** The numbers of the tickets still holding `issue` back. */
const openBlockers = (issue: SnapshotIssue): number[] =>
    issue.blockedBy.filter(({ open }) => open).map(({ number }) => number);

export interface QueueGroup {
    status: (typeof SECTIONS)[number][0];
    tickets: { issue: SnapshotIssue; unblocks: number }[];
}

/** Every open-ticket queue, empty ones included, each most-unblocking first. */
export const groupQueue = (issues: SnapshotIssue[]): QueueGroup[] => {
    const counts = unblockCounts(issues);

    return SECTIONS.map(([status]) => ({
        status,
        tickets: issues
            .filter((issue) => ticketStatus(issue) === status)
            .map((issue) => ({ issue, unblocks: counts.get(issue.number) ?? 0 }))
            .sort((a, b) => b.unblocks - a.unblocks || a.issue.number - b.issue.number),
    }));
};

/** The open tickets as printable sections; empty sections are left out. */
export const describeQueue = (issues: SnapshotIssue[]): string[] =>
    groupQueue(issues).flatMap(({ status, tickets }) =>
        tickets.length === 0
            ? []
            : [
                  `${HEADINGS[status]} (${tickets.length})`,
                  ...tickets.map(({ issue, unblocks }) => {
                      const tails = [
                          issue.caps.length > 0 ? issue.caps.join(", ") : "no cap: label",
                          unblocks > 0 ? `unblocks ${unblocks}` : "",
                          status === "blocked"
                              ? `by ${openBlockers(issue)
                                    .map((number) => `#${number}`)
                                    .join(" ")}`
                              : "",
                      ].filter(Boolean);

                      return `  #${issue.number} ${issue.title} — ${tails.join(" · ")}`;
                  }),
              ],
    );

/** What `next --json` prints; infrastructure/vscode/src/domain/next.ts reads this shape, so change both together. */
export interface NextReport {
    project: string;
    milestone: string;
    fileable: { id: string; title: string }[][];
    queues: {
        status: QueueGroup["status"];
        tickets: {
            number: number;
            title: string;
            url: string;
            caps: string[];
            unblocks: number;
            blockedBy: number[];
        }[];
    }[];
}

export const nextReport = (
    project: string,
    milestone: string,
    fileable: { id: string; title: string }[][],
    issues: SnapshotIssue[],
): NextReport => ({
    project,
    milestone,
    fileable,
    queues: groupQueue(issues).map(({ status, tickets }) => ({
        status,
        tickets: tickets.map(({ issue, unblocks }) => ({
            number: issue.number,
            title: issue.title,
            url: issue.url,
            caps: issue.caps,
            unblocks,
            blockedBy: openBlockers(issue),
        })),
    })),
});
