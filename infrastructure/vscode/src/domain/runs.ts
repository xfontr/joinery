import slugify from "slugify";

/** A background session from `claude agents --json`, the only kind that carries `state`. */
export interface Run {
    ticket: number;
    sessionId: string;
    cwd: string;
    name: string;
    /** `working` and `done` are the states seen in #750; any other is shown as given. */
    state: string;
    startedAt: number;
    unattended: boolean;
}

interface Session {
    cwd?: unknown;
    kind?: unknown;
    sessionId?: unknown;
    name?: unknown;
    state?: unknown;
    startedAt?: unknown;
}

const WORKTREES = ".claude/worktrees";
const SLUG_LENGTH = 40;

/** Where a ticket's worktree goes, as `.claude/worktrees/<n>-<slug>` under the main checkout. */
export const worktreePath = (main: string, ticket: number, title: string): string => {
    const slug = slugify(title, { lower: true, strict: true })
        .slice(0, SLUG_LENGTH)
        .replace(/-$/, "");

    const folder = slug ? `${ticket}-${slug}` : String(ticket);

    return `${main}/${WORKTREES}/${folder}`;
};

/** The ticket a worktree was made for, from its `<n>-<slug>` folder under `.claude/worktrees`. */
export const ticketOfWorktree = (main: string, path: string): number | null => {
    const prefix = `${main}/${WORKTREES}/`;
    if (!path.startsWith(prefix)) return null;

    const match = /^(\d+)(?:-[^/]*)?$/.exec(path.slice(prefix.length));

    return match ? Number(match[1]) : null;
};

export const runName = (ticket: number, unattended: boolean): string =>
    unattended ? `#${ticket} ship` : `#${ticket}`;

/**
 * Each ticket's latest background run in this repo's worktrees. `claude agents --json --cwd`
 * returns nothing (#750), so every session is listed and matched by `cwd` here.
 */
export const runsByTicket = (
    stdout: string,
    main: string,
    canonical: (path: string) => string = (path) => path,
): Map<number, Run> => {
    let sessions: unknown;

    try {
        sessions = JSON.parse(stdout);
    } catch {
        return new Map();
    }

    if (!Array.isArray(sessions)) return new Map();

    const runs = new Map<number, Run>();

    for (const session of sessions as Session[]) {
        if (session.kind !== "background" || typeof session.cwd !== "string") continue;

        const ticket = ticketOfWorktree(main, canonical(session.cwd));
        if (ticket === null) continue;

        const name = typeof session.name === "string" ? session.name : "";

        const run: Run = {
            ticket,
            sessionId: String(session.sessionId),
            cwd: session.cwd,
            name,
            state: typeof session.state === "string" ? session.state : "unknown",
            startedAt: typeof session.startedAt === "number" ? session.startedAt : 0,
            unattended: name === runName(ticket, true),
        };

        const known = runs.get(ticket);
        if (!known || known.startedAt < run.startedAt) runs.set(ticket, run);
    }

    return runs;
};

/** Unattended runs still working, which `joinery.maxRuns` caps. */
export const unattendedWorking = (runs: Iterable<Run>): number =>
    [...runs].filter((run) => run.unattended && run.state === "working").length;

/** Why an unattended run waits: the warning `joinery.maxRuns` raises before starting one more. */
export const runLimitMessage = (ticket: number, working: number, maxRuns: number): string => {
    const runs = working === 1 ? "1 unattended run is" : `${working} unattended runs are`;

    return `#${ticket} not started: ${runs} already going and joinery.maxRuns is ${maxRuns}. Run it anyway?`;
};

/** The seen session ids after opening `sessionId`, dropping those of runs that are gone. */
export const seenAfter = (
    runs: Iterable<Run>,
    seen: Iterable<string>,
    sessionId: string,
): string[] => {
    const known = new Set([...runs].map((run) => run.sessionId));

    return [...[...seen].filter((id) => known.has(id)), sessionId];
};

const age = (startedAt: number, now: number): string => {
    const minutes = Math.max(0, Math.floor((now - startedAt) / 60_000));
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);

    return hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d`;
};

/** A run's description on its ticket row, as the lab words it: state · kind · age. */
export const runDescription = (run: Run, now: number): string =>
    [run.state, run.unattended ? "unattended" : "", age(run.startedAt, now)]
        .filter(Boolean)
        .join(" · ");
