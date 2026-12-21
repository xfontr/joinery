import { describe, expect, it } from "vitest";
import type { NextReport, QueueStatus, Ticket } from "./next.ts";
import {
    activeProject,
    nowMessage,
    nowTree,
    projectCounts,
    projectsTree,
    type ProjectState,
} from "./tree.ts";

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
});
