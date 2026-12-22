export type QueueStatus = "waiting-on-you" | "ready" | "in-flight" | "blocked";

export interface Ticket {
    number: number;
    title: string;
    url: string;
    caps: string[];
    unblocks: number;
    blockedBy: number[];
}

/** Mirrors `NextReport` in infrastructure/scripts/src/workflow/domain/queue.ts; change both together. */
export interface NextReport {
    project: string;
    milestone: string;
    fileable: { id: string; title: string }[][];
    queues: { status: QueueStatus; tickets: Ticket[] }[];
}

const isReport = (value: unknown): value is NextReport => {
    const report = value as Partial<NextReport> | null;

    return (
        typeof report?.project === "string" &&
        Array.isArray(report.fileable) &&
        Array.isArray(report.queues) &&
        report.queues.every((queue) => Array.isArray(queue.tickets))
    );
};

/** The report `pnpm workflow:next <id> --json` printed, or why it can't be read. */
export const parseReport = (stdout: string): NextReport | { problem: string } => {
    try {
        const value: unknown = JSON.parse(stdout);

        return isReport(value) ? value : { problem: "workflow:next printed an unexpected shape" };
    } catch {
        return { problem: "workflow:next printed no JSON" };
    }
};

export const ticketsIn = (report: NextReport, status: QueueStatus): Ticket[] =>
    report.queues.find((queue) => queue.status === status)?.tickets ?? [];
