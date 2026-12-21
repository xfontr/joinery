import { describe, expect, it } from "vitest";
import type { NextReport, QueueStatus, Ticket } from "./next.ts";
import type { Run } from "./runs.ts";
import {
    activeProject,
    nowMessage,
    nowTree,
    projectCounts,
    projectsTree,
    type Live,
    type ProjectState,
} from "./tree.ts";

const run = (ticketNumber: number, overrides: Partial<Run> = {}): Run => ({
    ticket: ticketNumber,
    sessionId: `s${ticketNumber}`,
    cwd: `/repo/.claude/worktrees/${ticketNumber}-x`,
    name: `#${ticketNumber}`,
    state: "working",
    startedAt: 0,
    unattended: false,
    ...overrides,
});

const live = (runs: Run[], seen: string[] = []): Live => ({
    runs: new Map(runs.map((each) => [each.ticket, each])),
    now: 5 * 60_000,
    seen: new Set(seen),
});

const ticket = (number: number, overrides: Partial<Ticket> = {}): Ticket => ({
    number,
    title: `Ticket ${number}`,
    url: `https://github.com/o/r/issues/${number}`,
    caps: ["search"],
    unblocks: 0,
    blockedBy: [],
    ...overrides,
});

const project = (
    id: string,
    queues: Partial<Record<QueueStatus, Ticket[]>> = {},
    fileable: NextReport["fileable"] = [],
): ProjectState => ({
    id,
    report: {
        project: id,
        milestone: id,
        fileable,
        queues: (["waiting-on-you", "ready", "in-flight", "blocked"] as const).map((status) => ({
            status,
            tickets: queues[status] ?? [],
        })),
    },
});

describe("activeProject", () => {
    it("finds the project holding the branch's ticket in any queue", () => {
        const states = [
            project("a", { ready: [ticket(1)] }),
            project("b", { blocked: [ticket(2)] }),
        ];

        expect(activeProject(states, 2)).toBe("b");
        expect(activeProject(states, null)).toBeNull();
    });
});

describe("projectsTree", () => {
    it("puts the branch's project first and open, with its queues in the lab's order", () => {
        const states = [
            project("a", { ready: [ticket(1)] }),
            project("b", { blocked: [ticket(3, { blockedBy: [2] })], "in-flight": [ticket(2)] }, [
                [{ id: "go-live", title: "Go live" }],
            ]),
        ];

        const [first, second] = projectsTree(states, "b");

        expect([first?.label, first?.expanded, second?.expanded]).toEqual(["b", true, false]);
        expect(first?.children.map(({ label, description }) => [label, description])).toEqual([
            ["In flight", "1"],
            ["Can file", "1"],
            ["Blocked", "1"],
        ]);
        expect(first?.children[2]?.children[0]?.description).toBe("blocked by #2");
    });

    it("keeps a project that failed to load, with its problem, so it never silently drops out", () => {
        const [row] = projectsTree([{ id: "broken", problem: "no milestone" }], null);

        expect([row?.label, row?.description, row?.icon?.name]).toEqual([
            "broken",
            "no milestone",
            "error",
        ]);
    });
});

describe("ticket actions", () => {
    it("offers pick and run on a ready ticket, file on a block, and attach only on a ticket with a run", () => {
        const states = [
            project("a", { ready: [ticket(1), ticket(2)], "in-flight": [ticket(3)] }, [
                [
                    { id: "home", title: "Home" },
                    { id: "about", title: "About" },
                ],
            ]),
        ];

        const [a] = projectsTree(states, "a", live([run(2)]));
        const rows = a?.children.flatMap(({ children }) => children) ?? [];

        expect(rows.map(({ label, contextValue }) => [label, contextValue])).toEqual([
            ["#3 Ticket 3", "ticket"],
            ["#1 Ticket 1", "ticket ready"],
            ["#2 Ticket 2", "ticket run"],
            ["Home + About", "block"],
        ]);
        expect(rows[3]?.block).toEqual({ project: "a", ids: ["home", "about"] });
        expect(rows[1]?.ticket).toEqual({ number: 1, title: "Ticket 1" });
    });
});

describe("run state", () => {
    it("shows each run's state from claude agents on its ticket, and an unseen finished run as unread", () => {
        const states = [project("a", { "in-flight": [ticket(1), ticket(2), ticket(3)] })];

        const [a] = nowTree(
            states,
            null,
            live(
                [run(1), run(2, { state: "done", unattended: true }), run(3, { state: "done" })],
                ["s3"],
            ),
        );

        expect(
            a?.children.map(({ description, icon, unread }) => [description, icon?.name, unread]),
        ).toEqual([
            ["working · 5m", "loading~spin", false],
            ["done · unattended · 5m", "pass-filled", true],
            ["done · 5m", "pass-filled", false],
        ]);
    });

    it("never maps a state it hasn't seen to working or needs-you", () => {
        const [a] = nowTree(
            [project("a", { "in-flight": [ticket(1)] })],
            null,
            live([run(1, { state: "paused" })]),
        );

        expect([a?.children[0]?.description, a?.children[0]?.icon?.name]).toEqual([
            "paused · 5m",
            "circle-outline",
        ]);
    });
});

describe("projectCounts", () => {
    it("says a project with nothing open or to file is done, not blank", () => {
        expect(projectCounts(project("a"))).toBe("nothing open");
        expect(projectCounts(project("a", { blocked: [ticket(1)] }))).toBe("1 blocked");
    });
});

describe("nowTree", () => {
    it("gathers the owner's tickets from every project on top, then each project's live tickets", () => {
        const states = [
            project("a", { "waiting-on-you": [ticket(1)], "in-flight": [ticket(2)] }),
            project("b", { ready: [ticket(3)] }),
        ];

        const [inbox, a, ...rest] = nowTree(states, null);

        expect(inbox?.children.map(({ description }) => description)).toEqual(["a · search"]);
        expect(a?.children.map(({ label }) => label)).toEqual(["#1 Ticket 1", "#2 Ticket 2"]);
        expect(rest).toEqual([]);
    });
});

describe("nowMessage", () => {
    it("counts across projects and names the ones that failed", () => {
        const states: ProjectState[] = [
            project("a", { "waiting-on-you": [ticket(1)], "in-flight": [ticket(2), ticket(3)] }),
            { id: "b", problem: "gh failed" },
        ];

        expect(nowMessage(states)).toBe(
            "1 waiting on you · 2 in flight · 1 project failed to load",
        );
    });

    it("adds the runs still working and the finished ones not yet seen", () => {
        const states = [project("a", { "in-flight": [ticket(1), ticket(2), ticket(3)] })];
        const runs = live([run(1), run(2, { state: "done" }), run(3, { state: "done" })], ["s3"]);

        expect(nowMessage(states, runs)).toBe("3 in flight · 1 running · 1 finished");
    });
});
