import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Holder } from "../domain/lock.ts";

const repo = vi.hoisted(() => ({ gitDir: "" }));
vi.mock("../../shared/adapters/git.ts", () => ({ git: () => repo.gitDir }));

import { lockPath, releaseLock, takeLock } from "./lock.ts";

const children: ChildProcess[] = [];

const startProcess = async (script: string): Promise<number> => {
    const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)", script]);
    children.push(child);
    await new Promise((resolve) => child.once("spawn", resolve));

    return child.pid!;
};

const holder = (pid: number, worktree = "a"): Holder => ({
    pid,
    worktree,
    trigger: "check",
    startedAt: 0,
});

beforeEach(() => {
    repo.gitDir = mkdtempSync(join(tmpdir(), "lock-"));
});

afterEach(() => {
    for (const child of children.splice(0)) child.kill("SIGKILL");
    rmSync(repo.gitDir, { recursive: true, force: true });
});

describe("takeLock", () => {
    it("hands a second run the first one's details instead of letting both start", async () => {
        const first = holder(await startProcess("src/tasks/index.ts"), "first");

        expect(takeLock(first)).toBeUndefined();
        expect(takeLock(holder(process.pid, "second"))).toEqual(first);
    });

    it("takes over from a killed run, so one crash can't block every later check", () => {
        writeFileSync(lockPath(), JSON.stringify(holder(2 ** 30)));

        expect(takeLock(holder(process.pid))).toBeUndefined();
    });

    it("takes over when the dead run's pid now belongs to something else", async () => {
        writeFileSync(lockPath(), JSON.stringify(holder(await startProcess("server.js"))));

        expect(takeLock(holder(process.pid))).toBeUndefined();
    });

    it("takes over a damaged lock", () => {
        writeFileSync(lockPath(), "{");

        expect(takeLock(holder(process.pid))).toBeUndefined();
    });
});

describe("releaseLock", () => {
    it("frees the lock and leaves nothing else behind in .git", () => {
        takeLock(holder(process.pid));
        releaseLock(process.pid);

        expect(readdirSync(repo.gitDir)).toEqual([]);
    });

    it("never frees a lock another run holds", async () => {
        const other = holder(await startProcess("src/tasks/index.ts"), "other");
        takeLock(other);
        releaseLock(process.pid);

        expect(takeLock(holder(process.pid))).toEqual(other);
    });
});
