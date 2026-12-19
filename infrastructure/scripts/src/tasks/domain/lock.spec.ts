import { describe, expect, it } from "vitest";
import { parseHolder, waitingFor, type Holder } from "./lock.ts";

const HOLDER = {
    pid: 42,
    worktree: "681-whole-repo-audits",
    trigger: "check",
    startedAt: 1_000,
} satisfies Holder;

describe("parseHolder", () => {
    it("reads a damaged lock as nobody's, so it can't block every later run", () => {
        expect(parseHolder(JSON.stringify(HOLDER))).toEqual(HOLDER);
        expect(parseHolder("")).toBeUndefined();
        expect(parseHolder("null")).toBeUndefined();
        expect(parseHolder("{}")).toBeUndefined();
    });
});

describe("waitingFor", () => {
    it("names the worktree and how long it has run, so a wait never looks like a hang", () => {
        expect(waitingFor(HOLDER, 101_000)).toContain("681-whole-repo-audits");
        expect(waitingFor(HOLDER, 101_000)).toContain("1m 40s");
        expect(waitingFor(HOLDER, 9_000)).toContain("8s");
    });
});
