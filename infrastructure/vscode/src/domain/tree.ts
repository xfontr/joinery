import { ticketsIn, type NextReport, type QueueStatus, type Ticket } from "./next.ts";
import { runDescription, type Run } from "./runs.ts";

export type ProjectState = { id: string; report: NextReport } | { id: string; problem: string };

/** A codicon id and an optional theme colour id, as VS Code's `ThemeIcon` takes them. */
interface Icon {
    name: string;
    color?: string;
}

/** One row of a tree view, free of the VS Code API so it can be built and checked in a spec. */
export interface Node {
    id: string;
    label: string;
    description?: string;
    icon?: Icon;
    bold?: boolean;
    /** A ticket's issue page, for the inline "Open the issue" action. */
    url?: string;
    /** Which inline actions the row offers, matched by the manifest's `viewItem` clauses. */
    contextValue?: string;
    ticket?: { number: number; title: string };
    block?: { project: string; ids: string[] };
    run?: Run;
    /** A run that finished since the owner last attached to it. */
    unread?: boolean;
    expanded?: boolean;
    children: Node[];
}

/** The background runs by ticket, the time to age them against and the sessions already seen. */
export interface Live {
    runs: Map<number, Run>;
    now: number;
    seen: Set<string>;
}

const NO_RUNS: Live = { runs: new Map(), now: 0, seen: new Set() };

const WAITING: Icon = { name: "account", color: "charts.yellow" };
const DIM = "disabledForeground";

const QUEUES: { key: QueueStatus | "can-file"; label: string }[] = [
    { key: "waiting-on-you", label: "Waiting on you" },
    { key: "in-flight", label: "In flight" },
    { key: "ready", label: "Ready" },
    { key: "can-file", label: "Can file" },
    { key: "blocked", label: "Blocked" },
];

const TICKET_ICONS = {
    "waiting-on-you": WAITING,
    "in-flight": { name: "play-circle", color: "charts.blue" },
    ready: { name: "issue-opened", color: DIM },
    blocked: { name: "circle-slash", color: DIM },
} as const satisfies Record<QueueStatus, Icon>;

const RUN_ICONS: Record<string, Icon> = {
    working: { name: "loading~spin", color: "charts.blue" },
    done: { name: "pass-filled", color: "charts.green" },
};

const blockers = (ticket: Ticket): string =>
    ticket.blockedBy.map((number) => `#${number}`).join(" ");

const isUnread = (run: Run, live: Live): boolean =>
    run.state === "done" && !live.seen.has(run.sessionId);

const ticketNode = (
    scope: string,
    status: QueueStatus,
    ticket: Ticket,
    live: Live,
    prefix = "",
): Node => {
    const node: Node = {
        id: `${scope}:t:${ticket.number}`,
        label: `#${ticket.number} ${ticket.title}`,
        description:
            status === "blocked"
                ? `blocked by ${blockers(ticket)}`
                : `${prefix}${ticket.caps.join(", ")}`,
        icon: TICKET_ICONS[status],
        url: ticket.url,
        contextValue: status === "ready" ? "ticket ready" : "ticket",
        ticket: { number: ticket.number, title: ticket.title },
        children: [],
    };

    const run = live.runs.get(ticket.number);
    if (!run) return node;

    return {
        ...node,
        description: `${prefix}${runDescription(run, live.now)}`,
        icon: RUN_ICONS[run.state] ?? { name: "circle-outline" },
        contextValue: "ticket run",
        run,
        unread: isUnread(run, live),
    };
};

const fileableNode = (
    scope: string,
    project: string,
    bundle: { id: string; title: string }[],
): Node => ({
    id: `${scope}:f:${bundle.map(({ id }) => id).join("+")}`,
    label: bundle.map(({ title }) => title).join(" + "),
    description: bundle.map(({ id }) => id).join(" + "),
    icon: { name: "issue-draft", color: DIM },
    contextValue: "block",
    block: { project, ids: bundle.map(({ id }) => id) },
    children: [],
});

/** The project whose queues hold the branch's ticket, so it can lead both views. */
export const activeProject = (states: ProjectState[], ticket: number | null): string | null =>
    states.find(
        (state) =>
            "report" in state &&
            state.report.queues.some((queue) =>
                queue.tickets.some(({ number }) => number === ticket),
            ),
    )?.id ?? null;

const isEmpty = (report: NextReport): boolean =>
    report.fileable.length === 0 && report.queues.every((queue) => queue.tickets.length === 0);

/** The project's icon: its most urgent queue, so a collapsed row still says whether it needs you. */
const projectIcon = (state: ProjectState): Icon => {
    if ("problem" in state) return { name: "error", color: "charts.red" };
    if (ticketsIn(state.report, "waiting-on-you").length > 0) return WAITING;
    if (ticketsIn(state.report, "in-flight").length > 0) return TICKET_ICONS["in-flight"];
    if (isEmpty(state.report)) return { name: "pass", color: DIM };

    return { name: "circle-large-outline", color: DIM };
};

const COUNTED: [QueueStatus | "can-file", string][] = [
    ["waiting-on-you", "waiting on you"],
    ["in-flight", "in flight"],
    ["ready", "ready"],
    ["can-file", "to file"],
];

const queueSize = (report: NextReport, key: QueueStatus | "can-file"): number =>
    key === "can-file" ? report.fileable.length : ticketsIn(report, key).length;

export const projectCounts = (state: ProjectState): string => {
    if ("problem" in state) return state.problem;

    const parts = COUNTED.map(([key, word]) => [queueSize(state.report, key), word] as const)
        .filter(([size]) => size > 0)
        .map(([size, word]) => `${size} ${word}`);

    if (parts.length > 0) return parts.join(" · ");

    return isEmpty(state.report)
        ? "nothing open"
        : `${ticketsIn(state.report, "blocked").length} blocked`;
};

const ordered = (states: ProjectState[], active: string | null): ProjectState[] => [
    ...states.filter(({ id }) => id === active),
    ...states.filter(({ id }) => id !== active),
];

const projectRow = (
    scope: string,
    state: ProjectState,
    active: boolean,
    description: string,
    children: Node[],
): Node => ({
    id: `${scope}:p:${state.id}`,
    label: state.id,
    description: active ? ["this branch", description].filter(Boolean).join(" · ") : description,
    icon: projectIcon(state),
    bold: active,
    expanded: active,
    children,
});

/** The Projects view: every project with its queues, the branch's project first and open. */
export const projectsTree = (
    states: ProjectState[],
    active: string | null,
    live: Live = NO_RUNS,
): Node[] =>
    ordered(states, active).map((state) => {
        const isActive = state.id === active;
        const scope = `projects:${state.id}`;

        if ("problem" in state)
            return projectRow("projects", state, isActive, projectCounts(state), []);

        const queues = QUEUES.flatMap(({ key, label }): Node[] => {
            const children =
                key === "can-file"
                    ? state.report.fileable.map((bundle) => fileableNode(scope, state.id, bundle))
                    : ticketsIn(state.report, key).map((ticket) =>
                          ticketNode(scope, key, ticket, live),
                      );

            return children.length > 0
                ? [
                      {
                          id: `${scope}:q:${key}`,
                          label,
                          description: String(children.length),
                          expanded: isActive,
                          children,
                      },
                  ]
                : [];
        });

        return projectRow(
            "projects",
            state,
            isActive,
            projectCounts(state),
            queues.length > 0
                ? queues
                : [
                      {
                          id: `${scope}:empty`,
                          label: "Nothing open",
                          icon: { name: "check-all", color: DIM },
                          children: [],
                      },
                  ],
        );
    });

/** The Now view: the owner's tickets across projects on top, then what's moving, grouped by project. */
export const nowTree = (
    states: ProjectState[],
    active: string | null,
    live: Live = NO_RUNS,
): Node[] => {
    const reports = ordered(states, active).filter((state) => "report" in state);

    const gates = reports.flatMap(({ id, report }) =>
        ticketsIn(report, "waiting-on-you").map((ticket) =>
            ticketNode("now:inbox", "waiting-on-you", ticket, live, `${id} · `),
        ),
    );

    const inbox: Node[] =
        gates.length > 0
            ? [
                  {
                      id: "now:inbox",
                      label: "Waiting on you",
                      description: `${gates.length} across projects`,
                      icon: { name: "inbox", color: "charts.yellow" },
                      expanded: true,
                      children: gates,
                  },
              ]
            : [];

    const projects = reports.flatMap((state): Node[] => {
        const scope = `now:${state.id}`;

        const moving = [
            ...ticketsIn(state.report, "waiting-on-you").map((ticket) =>
                ticketNode(scope, "waiting-on-you", ticket, live),
            ),
            ...ticketsIn(state.report, "in-flight").map((ticket) =>
                ticketNode(scope, "in-flight", ticket, live),
            ),
        ];

        return moving.length > 0
            ? [{ ...projectRow("now", state, state.id === active, "", moving), expanded: true }]
            : [];
    });

    return [...inbox, ...projects];
};

/** The line above the Now view; empty when nothing waits or moves. */
export const nowMessage = (states: ProjectState[], live: Live = NO_RUNS): string => {
    const count = (status: QueueStatus): number =>
        states.reduce(
            (sum, state) => sum + ("report" in state ? ticketsIn(state.report, status).length : 0),
            0,
        );

    const failed = states.filter((state) => "problem" in state).length;
    const runs = [...live.runs.values()];

    return [
        [count("waiting-on-you"), "waiting on you"],
        [count("in-flight"), "in flight"],
        [runs.filter((run) => run.state === "working").length, "running"],
        [runs.filter((run) => isUnread(run, live)).length, "finished"],
        [failed, failed === 1 ? "project failed to load" : "projects failed to load"],
    ]
        .filter(([size]) => size)
        .map(([size, word]) => `${size} ${word}`)
        .join(" · ");
};
