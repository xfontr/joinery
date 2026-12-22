/** The prefix of the GitHub label that places an issue under a capability. */
export const CAPABILITY_LABEL_PREFIX = "cap:";

/** Mirrors `OWNER_LABEL` in apps/developer-portal/layers/workflows/shared/constants.ts. */
export const OWNER_LABEL = "owner";

export const BOARD = "Joinery";

/** The board's Number field holding a ticket's Fibonacci complexity estimate. */
export const COMPLEXITY_FIELD = "Complexity";

/** One issue as `adapters/gh.ts` hands it over, its GraphQL connections already flattened. */
export interface GhIssue {
    number: number;
    title: string;
    url: string;
    state: string;
    stateReason: string;
    labels: { name: string }[];
    createdAt: string;
    closedAt: string | null;
    blockedBy: { number: number; state: string; closedAt: string | null }[];
    /** Branches linked on the issue's Development panel. */
    branches: number;
    /** Open pull requests that would close the issue. */
    pullRequests: number;
    /** The board's Complexity value, null when nobody has estimated it. */
    complexity: number | null;
}

export interface SnapshotIssue {
    number: number;
    title: string;
    url: string;
    state: "open" | "closed";
    reason: "completed" | "not_planned" | null;
    caps: string[];
    createdAt: string;
    closedAt: string | null;
    /** The author date of every commit whose subject names this issue as `[#N]`, ascending. */
    activity: string[];
    /** Each blocker's close date too, so the portal can replay a past day. */
    blockedBy: { number: number; open: boolean; closedAt: string | null }[];
    branch: boolean;
    /** An open pull request would close it, so work started even without a linked branch. */
    pr: boolean;
    owner: boolean;
    complexity: number | null;
}

/**
 * Read back by `readSnapshot` in apps/developer-portal/layers/workflows/shared/snapshot.ts; change
 * both together.
 */
export interface Snapshot {
    syncedAt: string;
    milestone: string;
    issues: SnapshotIssue[];
    noMilestone: SnapshotIssue[];
}

const reasonOf = (issue: GhIssue): SnapshotIssue["reason"] => {
    if (issue.state !== "CLOSED") return null;

    return issue.stateReason === "NOT_PLANNED" ? "not_planned" : "completed";
};

const ISSUE_TAG = /\[#(\d+)\]/g;

/** `git log --format=%ad%x09%s --date=short` output to each issue's commit dates, ascending. */
export const activityByIssue = (log: string): Map<number, string[]> => {
    const byIssue = new Map<number, string[]>();

    for (const line of log.split("\n")) {
        const [day, subject] = line.split("\t");
        if (!day || !subject) continue;

        for (const number of new Set([...subject.matchAll(ISSUE_TAG)].map((match) => match[1]))) {
            const days = byIssue.get(Number(number)) ?? [];
            days.push(day);
            byIssue.set(Number(number), days);
        }
    }

    for (const days of byIssue.values()) days.sort((a, b) => a.localeCompare(b));

    return byIssue;
};

const capabilitiesOf = (issue: GhIssue): string[] => {
    const names = issue.labels
        .map(({ name }) => name)
        .filter((name) => name.startsWith(CAPABILITY_LABEL_PREFIX));

    return names
        .map((name) => name.slice(CAPABILITY_LABEL_PREFIX.length))
        .sort((a, b) => a.localeCompare(b));
};

const toIssue = (issue: GhIssue, activity: Map<number, string[]>): SnapshotIssue => ({
    number: issue.number,
    title: issue.title,
    url: issue.url,
    state: issue.state === "CLOSED" ? "closed" : "open",
    reason: reasonOf(issue),
    caps: capabilitiesOf(issue),
    createdAt: issue.createdAt,
    closedAt: issue.closedAt || null,
    activity: activity.get(issue.number) ?? [],
    blockedBy: issue.blockedBy
        .map(({ number, state, closedAt }) => ({ number, open: state === "OPEN", closedAt }))
        .sort((a, b) => a.number - b.number),
    branch: issue.branches > 0,
    pr: issue.pullRequests > 0,
    owner: issue.labels.some(({ name }) => name === OWNER_LABEL),
    complexity: issue.complexity,
});

export const toSnapshot = (
    milestone: string,
    issues: GhIssue[],
    noMilestone: GhIssue[],
    activity: Map<number, string[]>,
    syncedAt: string,
): Snapshot => {
    const byNumber = (list: GhIssue[]): SnapshotIssue[] =>
        list.map((issue) => toIssue(issue, activity)).sort((a, b) => a.number - b.number);

    return { syncedAt, milestone, issues: byNumber(issues), noMilestone: byNumber(noMilestone) };
};

const closedAtOf = (issue: SnapshotIssue | undefined, reason: SnapshotIssue["reason"]) =>
    issue?.state === "closed" && issue.reason === reason ? issue.closedAt : null;

/**
 * Closes `closing` (the ticket whose branch is synced) as the PR that closes it will, and keeps a
 * close already written down, so syncing after the merge leaves the committed file as it is.
 */
export const settleCloses = (
    next: Snapshot,
    previous: Snapshot | null,
    closing: number | null,
): Snapshot => {
    const before = new Map(previous?.issues.map((issue) => [issue.number, issue]));

    const issues = next.issues.map((issue): SnapshotIssue => {
        const old = before.get(issue.number);

        if (issue.number === closing && issue.state === "open") {
            return {
                ...issue,
                state: "closed",
                reason: "completed",
                closedAt: closedAtOf(old, "completed") ?? next.syncedAt,
                pr: false,
            };
        }

        const keptAt = closedAtOf(old, issue.reason);
        if (issue.state !== "closed" || !old || !keptAt) return issue;

        return {
            ...issue,
            closedAt: keptAt,
            activity: old.activity,
            branch: old.branch,
            pr: old.pr,
        };
    });

    const closedAt = new Map(
        issues.filter(({ state }) => state === "closed").map((issue) => [issue.number, issue]),
    );

    return {
        ...next,
        issues: issues.map((issue) => ({
            ...issue,
            blockedBy: issue.blockedBy.map((blocker) => {
                const settled = closedAt.get(blocker.number);

                return settled ? { ...blocker, open: false, closedAt: settled.closedAt } : blocker;
            }),
        })),
    };
};

/** The milestone and area label a parsed project file names, or why it can't be synced. */
export const syncTargetOf = (
    project: unknown,
): { milestone: string; area: string | null } | { problem: string } => {
    if (project === null || typeof project !== "object" || Array.isArray(project)) {
        return { problem: "the file isn't a mapping" };
    }

    const { milestone, area } = project as { milestone?: unknown; area?: unknown };

    if (typeof milestone !== "string" || milestone.trim() === "") {
        return { problem: "it names no `milestone:`" };
    }

    return { milestone, area: typeof area === "string" && area.trim() !== "" ? area : null };
};

/** Compared without `syncedAt`, so a sync that found nothing new leaves the file and its diff alone. */
export const sameIssues = (before: Snapshot | null, after: Snapshot): boolean =>
    before !== null &&
    before.milestone === after.milestone &&
    JSON.stringify(before.issues) === JSON.stringify(after.issues) &&
    JSON.stringify(before.noMilestone ?? []) === JSON.stringify(after.noMilestone);

export const describeSnapshot = ({ issues, noMilestone }: Snapshot): string => {
    const closed = issues.filter((issue) => issue.state === "closed").length;
    const unplaced = issues.filter((issue) => issue.caps.length === 0).length;

    const tails = [
        unplaced === 0 ? "" : `${unplaced} without a \`${CAPABILITY_LABEL_PREFIX}\` label`,
        noMilestone.length === 0 ? "" : `${noMilestone.length} open outside the milestone`,
    ].filter(Boolean);

    return [`${issues.length} issues (${closed} closed)`, ...tails].join(", ");
};
