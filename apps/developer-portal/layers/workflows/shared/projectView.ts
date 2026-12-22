import { routedNeeds, withStageNeeds } from "./capability.ts";
import { featuresOf, isEnabled, isGroupEnabled } from "./project.ts";
import { day, issueAsOf, ticketStatus } from "./ticket.ts";
import { ticketsToFile } from "./ticketSize.ts";
import { CAPABILITY_STATES } from "./constants.ts";
import type { Capability } from "./types/Capability.ts";
import type { CapabilityState } from "./types/CapabilityState.ts";
import type { CapabilityView } from "./types/CapabilityView.ts";
import type { Points } from "./types/Points.ts";
import type { Progress } from "./types/Progress.ts";
import type { Project } from "./types/Project.ts";
import type { ProjectView } from "./types/ProjectView.ts";
import type { Snapshot } from "./types/Snapshot.ts";
import type { StageView } from "./types/StageView.ts";
import type { Template } from "./types/Template.ts";

const progressOf = (capabilities: CapabilityView[]): Progress => {
    const counted = capabilities.filter(
        (capability) => capability.state !== "off" && capability.state !== "skipped",
    );

    const done = counted.filter((capability) => capability.state === "done").length;

    return {
        done,
        total: counted.length,
        percent: counted.length === 0 ? 0 : Math.round((done / counted.length) * 100),
    };
};

const NO_POINTS: Points = { done: 0, total: 0, estimated: 0, unestimated: 0 };

const addPoints = (list: Points[]): Points =>
    list.reduce(
        (sum, points) => ({
            done: sum.done + points.done,
            total: sum.total + points.total,
            estimated: sum.estimated + points.estimated,
            unestimated: sum.unestimated + points.unestimated,
        }),
        NO_POINTS,
    );

/** What needs the owner first, then what an agent can take, then what can't move yet. */
const LEFT_ORDER: CapabilityState[] = [
    "waiting-on-you",
    "ready",
    "in-flight",
    "can-file",
    "blocked",
    "waits",
];

const FINISHED = new Set<CapabilityState>(["done", "skipped", "off"]);

type Issue = NonNullable<ReturnType<typeof issueAsOf>>;

/** A project's blocks wired up: which are on, what each needs and unblocks, and its live tickets. */
interface Board {
    project: Project;
    asOf: string | null;
    issues: Issue[];
    all: Capability[];
    extraIds: Set<string>;
    byId: Map<string, Capability>;
    enabled: Map<string, boolean>;
    needs: Map<string, string[]>;
    dependents: Map<string, string[]>;
    live: Map<string, Issue[]>;
}

const boardOf = (
    project: Project,
    template: Template,
    snapshot: Snapshot | null,
    asOf: string | null,
): Board => {
    const syncedOn = snapshot?.syncedAt ? day(snapshot.syncedAt) : null;

    const issues = (snapshot?.issues ?? []).flatMap(
        (issue) => issueAsOf(issue, asOf, syncedOn) ?? [],
    );

    const extraIds = new Set(project.extras.map((extra) => extra.id));
    const all = withStageNeeds([...template.capabilities, ...project.extras]);

    const enabled = new Map(
        all.map((capability) => [
            capability.id,
            extraIds.has(capability.id)
                ? isGroupEnabled(capability.group, project, template)
                : isEnabled(capability, project, template),
        ]),
    );

    const needs = routedNeeds(all, ({ id }) => enabled.get(id) === true);
    const dependents = new Map(all.map(({ id }) => [id, [] as string[]]));
    for (const [id, list] of needs) for (const need of list) dependents.get(need)?.push(id);

    const live = new Map(
        all.map(({ id }) => [
            id,
            issues.filter((issue) => issue.caps.includes(id) && issue.reason !== "not_planned"),
        ]),
    );

    return {
        project,
        asOf,
        issues,
        all,
        extraIds,
        byId: new Map(all.map((capability) => [capability.id, capability])),
        enabled,
        needs,
        dependents,
        live,
    };
};

const settledFor = ({ project, asOf }: Board, id: string) => {
    const settled = project.settled[id];

    return settled && (!settled.on || asOf === null || settled.on <= asOf) ? settled : null;
};

const allClosed = (tickets: Issue[]): boolean =>
    tickets.length > 0 && tickets.every(({ state }) => state === "closed");

/** Whether a block no longer holds anything up: off, settled, or every ticket closed; memoised. */
const finishedIn = (board: Board): ((id: string) => boolean) => {
    const finished = new Map<string, boolean>();

    return (id) => {
        const known = finished.get(id);
        if (known !== undefined) return known;

        const result =
            !board.enabled.get(id) ||
            settledFor(board, id) !== null ||
            allClosed(board.live.get(id) ?? []);

        finished.set(id, result);

        return result;
    };
};

/** A block with no open ticket either waits on a need or can be filed, or is the owner's turn. */
const unticketedState = (board: Board, capability: Capability, open: string[]) => {
    if (capability.kind === "owner" && open.length === 0) return "waiting-on-you";

    const holding = open.filter(
        (need) =>
            board.byId.get(need)?.kind !== "build" || (board.live.get(need) ?? []).length === 0,
    );

    return holding.length > 0 ? "waits" : "can-file";
};

const stateOf = (
    board: Board,
    isFinished: (id: string) => boolean,
    capability: Capability,
): CapabilityState => {
    const { id } = capability;
    if (!board.enabled.get(id)) return "off";

    const settled = settledFor(board, id);
    if (settled) return settled.status;

    const tickets = board.live.get(id) ?? [];
    if (allClosed(tickets)) return "done";

    const open = (board.needs.get(id) ?? []).filter((need) => !isFinished(need));
    const openTickets = tickets.filter(({ state }) => state === "open");
    if (openTickets.length === 0) return unticketedState(board, capability, open);

    const statuses = openTickets.map(ticketStatus);
    if (statuses.includes("in-flight")) return "in-flight";
    if (open.length > 0 || statuses.every((status) => status === "blocked")) return "blocked";

    if (capability.kind === "owner" || statuses.includes("waiting-on-you")) {
        return "waiting-on-you";
    }

    return "ready";
};

/** How many open blocks wait on this one, directly or down the line. */
const unblockCount = (
    { dependents }: Board,
    isOpen: (id: string) => boolean,
    id: string,
): number => {
    const seen = new Set<string>();
    const queue = [...(dependents.get(id) ?? [])];

    for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
        if (seen.has(next) || !isOpen(next)) continue;
        seen.add(next);
        queue.push(...(dependents.get(next) ?? []));
    }

    return seen.size;
};

/** A block's points: its tickets' complexity shared between the blocks each names, else its estimate. */
const pointsOf = (board: Board, capability: Capability): Points => {
    const scores = (id: string) =>
        board.byId.has(id) && board.enabled.get(id) === true && !settledFor(board, id);

    if (!scores(capability.id)) return NO_POINTS;

    const tickets = board.live.get(capability.id) ?? [];

    if (tickets.length > 0) {
        return addPoints(
            tickets.map((ticket) => {
                const sharers = ticket.caps.filter(scores);
                const share = (ticket.complexity ?? 0) / sharers.length;

                return {
                    done: ticket.state === "closed" ? share : 0,
                    total: share,
                    estimated: 0,
                    unestimated: ticket.complexity === null && sharers[0] === capability.id ? 1 : 0,
                };
            }),
        );
    }

    return {
        done: 0,
        total: capability.complexity ?? 0,
        estimated: capability.complexity ?? 0,
        unestimated: capability.complexity === null ? 1 : 0,
    };
};

/** The longest run of open blocks, each waiting on the last, from one that can start now. */
const criticalPath = (
    { dependents }: Board,
    views: CapabilityView[],
    isOpen: (id: string) => boolean,
): string[] => {
    const chains = new Map<string, string[]>();

    const chainFrom = (id: string, walking: Set<string>): string[] => {
        const known = chains.get(id);
        if (known) return known;

        const next = (dependents.get(id) ?? [])
            .filter((dependent) => isOpen(dependent) && !walking.has(dependent))
            .map((dependent) => chainFrom(dependent, new Set([...walking, dependent])))
            .sort((a, b) => b.length - a.length)[0];

        const chain = [id, ...(next ?? [])];

        chains.set(id, chain);

        return chain;
    };

    return (
        views
            .filter((view) => isOpen(view.id) && view.waitingOn.length === 0)
            .map((view) => chainFrom(view.id, new Set([view.id])))
            .sort((a, b) => b.length - a.length)[0] ?? []
    );
};

const ticketsOf = (board: Board) => {
    const pool = board.all.filter(({ id }) => board.enabled.get(id) && !settledFor(board, id));

    const filedIds = new Set(
        pool.filter(({ id }) => (board.live.get(id) ?? []).length > 0).map(({ id }) => id),
    );

    const filed = board.issues.filter(
        (issue) => issue.caps.length > 0 && issue.reason !== "not_planned",
    );

    return { filed: filed.length, toFile: ticketsToFile(pool, board.needs, filedIds) };
};

const capabilityViews = (board: Board): CapabilityView[] => {
    const isFinished = finishedIn(board);

    const states = new Map(
        board.all.map((capability) => [capability.id, stateOf(board, isFinished, capability)]),
    );

    const isOpen = (id: string) => !FINISHED.has(states.get(id) ?? "off");

    return board.all.map((capability) => ({
        ...capability,
        enabled: board.enabled.get(capability.id) ?? false,
        extra: board.extraIds.has(capability.id),
        note: board.project.settled[capability.id]?.note || null,
        issues: board.issues.filter((issue) => issue.caps.includes(capability.id)),
        state: states.get(capability.id) ?? "off",
        needs: board.needs.get(capability.id) ?? [],
        unblocks: board.dependents.get(capability.id) ?? [],
        waitingOn: isOpen(capability.id)
            ? (board.needs.get(capability.id) ?? []).filter((need) => !isFinished(need))
            : [],
        unblockCount: unblockCount(board, isOpen, capability.id),
        points: pointsOf(board, capability),
    }));
};

const countsOf = (views: CapabilityView[]) =>
    Object.fromEntries(
        CAPABILITY_STATES.map((state) => [
            state,
            views.filter((view) => view.state === state).length,
        ]),
    ) as Record<CapabilityState, number>;

/** One project laid over its template and its last GitHub snapshot, as of a day or as synced. */
export const projectView = (
    project: Project,
    template: Template,
    snapshot: Snapshot | null,
    asOf: string | null = null,
): ProjectView => {
    const board = boardOf(project, template, snapshot, asOf);
    const views = capabilityViews(board);
    const open = new Set(views.filter(({ state }) => !FINISHED.has(state)).map(({ id }) => id));
    const isOpen = (id: string) => open.has(id);

    const stages: StageView[] = template.stages.map((stage) => {
        const capabilities = views.filter((capability) => capability.stage === stage.id);

        return {
            ...stage,
            capabilities,
            progress: progressOf(capabilities),
            points: addPoints(capabilities.map(({ points }) => points)),
        };
    });

    const left = views
        .filter((view) => isOpen(view.id))
        .sort(
            (a, b) =>
                LEFT_ORDER.indexOf(a.state) - LEFT_ORDER.indexOf(b.state) ||
                b.unblockCount - a.unblockCount,
        );

    return {
        project,
        template,
        snapshot,
        asOf,
        features: featuresOf(project, template),
        stages,
        capabilities: views,
        left,
        counts: countsOf(views),
        critical: criticalPath(board, views, isOpen),
        progress: progressOf(views),
        points: addPoints(views.map(({ points }) => points)),
        tickets: ticketsOf(board),
        syncedAt: snapshot?.syncedAt ?? null,
    };
};
