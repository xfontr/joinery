import { describe, expect, it } from "vitest";
import {
    runDescription,
    runLimitMessage,
    runsByTicket,
    seenAfter,
    ticketOfWorktree,
    unattendedWorking,
    worktreePath,
} from "./runs.ts";

const MAIN = "/repo";

const session = (fields: Record<string, unknown>): Record<string, unknown> => ({
    pid: 1,
    id: "a1",
    kind: "background",
    cwd: `${MAIN}/.claude/worktrees/753-ticket-actions`,
    sessionId: "s1",
    name: "#753",
    status: "idle",
    state: "working",
    startedAt: 1_000,
    ...fields,
});

const list = (...sessions: Record<string, unknown>[]): string => JSON.stringify(sessions);

describe("worktreePath", () => {
    it("puts the worktree under the main checkout as <n>-<slug>, cut before a trailing dash", () => {
        expect(worktreePath(MAIN, 753, "Ticket actions and run state")).toBe(
            "/repo/.claude/worktrees/753-ticket-actions-and-run-state",
        );
        expect(worktreePath(MAIN, 9, "Volume 15 and the Covid volume's own term are missing")).toBe(
            "/repo/.claude/worktrees/9-volume-15-and-the-covid-volumes-own-term",
        );
    });

    it("falls back to the bare number when the title has nothing to slug", () => {
        expect(worktreePath(MAIN, 7, "¿?")).toBe("/repo/.claude/worktrees/7");
    });
});

describe("ticketOfWorktree", () => {
    it.each([
        ["/repo/.claude/worktrees/753-ticket-actions", 753],
        ["/repo/.claude/worktrees/7", 7],
        ["/repo/.claude/worktrees/agent-a1", null],
        ["/repo/.claude/worktrees/753-x/apps/site", null],
        ["/other/.claude/worktrees/753-x", null],
        ["/repo", null],
    ])("reads %s as %s", (path, expected) => {
        expect(ticketOfWorktree(MAIN, path)).toBe(expected);
    });
});

describe("runsByTicket", () => {
    it("matches background sessions to tickets by cwd, since --cwd filters out every session", () => {
        const runs = runsByTicket(
            list(
                session({}),
                session({
                    kind: "interactive",
                    cwd: `${MAIN}/.claude/worktrees/1-x`,
                    state: undefined,
                }),
                session({ cwd: MAIN, sessionId: "main" }),
            ),
            MAIN,
        );

        expect([...runs.keys()]).toEqual([753]);
        expect(runs.get(753)).toMatchObject({
            sessionId: "s1",
            state: "working",
            unattended: false,
        });
    });

    it("keeps the latest run when a ticket's worktree has several", () => {
        const runs = runsByTicket(
            list(
                session({ sessionId: "old", startedAt: 1, state: "done" }),
                session({ sessionId: "new", startedAt: 2, name: "#753 ship" }),
            ),
            MAIN,
        );

        expect(runs.get(753)).toMatchObject({ sessionId: "new", unattended: true });
    });

    it("compares paths through canonical, so a symlinked checkout still matches", () => {
        const runs = runsByTicket(
            list(session({ cwd: "/private/repo/.claude/worktrees/753-x" })),
            MAIN,
            (path) => path.replace("/private", ""),
        );

        expect(runs.get(753)?.cwd).toBe("/private/repo/.claude/worktrees/753-x");
    });

    it("passes a state it hasn't seen through as given", () => {
        expect(runsByTicket(list(session({ state: "paused" })), MAIN).get(753)?.state).toBe(
            "paused",
        );
    });

    it.each(["", "not json", "{}"])("reads %j as no runs", (stdout) => {
        expect(runsByTicket(stdout, MAIN).size).toBe(0);
    });
});

describe("unattendedWorking", () => {
    it("counts only unattended runs still working, which joinery.maxRuns caps", () => {
        const runs = runsByTicket(
            list(
                session({ name: "#753 ship" }),
                session({ cwd: `${MAIN}/.claude/worktrees/2-b`, name: "#2 ship", state: "done" }),
                session({ cwd: `${MAIN}/.claude/worktrees/3-c`, name: "#3" }),
            ),
            MAIN,
        );

        expect(unattendedWorking(runs.values())).toBe(1);
    });
});

describe("runLimitMessage", () => {
    it("names the ticket, how many runs are going and the cap, in the singular for one", () => {
        expect(runLimitMessage(753, 1, 1)).toBe(
            "#753 not started: 1 unattended run is already going and joinery.maxRuns is 1. Run it anyway?",
        );
        expect(runLimitMessage(753, 2, 2)).toContain("2 unattended runs are already going");
    });
});

describe("seenAfter", () => {
    it("adds the opened run and forgets runs that no longer exist, so the list never grows", () => {
        const runs = runsByTicket(list(session({ sessionId: "s1" })), MAIN);

        expect(seenAfter(runs.values(), ["gone", "s1"], "s2")).toEqual(["s1", "s2"]);
    });
});

describe("runDescription", () => {
    it("words a run as state, kind and age, as the lab shows it", () => {
        const [run] = runsByTicket(
            list(session({ name: "#753 ship", startedAt: 0 })),
            MAIN,
        ).values();

        if (!run) throw new Error("no run parsed");

        expect(runDescription(run, 4 * 60_000)).toBe("working · unattended · 4m");
        expect(runDescription({ ...run, unattended: false }, 3 * 3_600_000)).toBe("working · 3h");
    });
});
