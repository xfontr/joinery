import { randomUUID } from "node:crypto";
import { availableParallelism, loadavg } from "node:os";
import { basename } from "node:path";
import process from "node:process";
import { setTimeout as sleep } from "node:timers/promises";
import { localBudget } from "@joinery/configs/vitest/utils/budget";
import type { Command } from "../shared/cli.ts";
import { repoRoot } from "../shared/adapters/git.ts";
import { out } from "../shared/adapters/io.ts";
import { appendTasks, currentBranch } from "../shared/adapters/usage.ts";
import { areaOf, callerOf, hookOf, isTimed } from "../shared/domain/usage.ts";
import { releaseLock, takeLock } from "./adapters/lock.ts";
import { docsMapCheck, invariantsCheck, lastRun, nx } from "./adapters/nx.ts";
import { isShared, limited } from "./domain/limits.ts";
import { waitingFor } from "./domain/lock.ts";
import { CHECK_STEPS, checkExit, loadOf, taskRowsOf, type RunContext } from "./domain/runs.ts";

/** The root commands that hand their Nx arguments through; `check` builds its own. */
const PASSTHROUGH = ["lint", "typecheck", "test", "build", "test:coverage", "unused:check"];

const contextOf = (trigger: string, run: string, startedAt: number): RunContext => ({
    at: new Date(startedAt).toISOString().slice(0, 10),
    run,
    trigger,
    hook: hookOf(process.env),
    caller: callerOf(process.env),
    area: areaOf(currentBranch()),
    load: loadOf(loadavg()[0] ?? 0, availableParallelism()),
});

const timedNx = (trigger: string, run: string, args: readonly string[]): number | null => {
    const startedAt = Date.now();
    const context = contextOf(trigger, run, startedAt);
    const status = nx(limited(args, process.env, localBudget().tasks));
    const nxRun = isTimed(process.env) ? lastRun() : undefined;

    if (nxRun) appendTasks(taskRowsOf(nxRun, context, startedAt));

    return status;
};

const POLL_MS = 2000;

const takeTurn = async (trigger: string, announced?: number): Promise<void> => {
    const holder = takeLock({
        pid: process.pid,
        worktree: basename(repoRoot()),
        trigger,
        startedAt: Date.now(),
    });

    if (!holder) return;

    if (holder.pid !== announced) out.info(waitingFor(holder, Date.now()));
    await sleep(POLL_MS);
    await takeTurn(trigger, holder.pid);
};

const inTurn = async <T>(trigger: string, task: () => T): Promise<T> => {
    if (!isShared(process.env)) return task();

    await takeTurn(trigger);

    try {
        return task();
    } finally {
        releaseLock(process.pid);
    }
};

/** Everything after the subcommand, untouched: `run` has already split flags from positionals. */
const nxArguments = (): string[] => process.argv.slice(3);

const passthrough =
    (trigger: string): Command =>
    async () => {
        const run = randomUUID().slice(0, 8);
        process.exitCode = (await inTurn(trigger, () => timedNx(trigger, run, nxArguments()))) ?? 1;
    };

const runSteps = (): (number | null)[] => {
    const run = randomUUID().slice(0, 8);
    const steps: (number | null)[] = [];

    for (const step of CHECK_STEPS) {
        const status = timedNx("check", run, step);
        steps.push(status);
        if (status !== 0) break;
    }

    return steps;
};

const check: Command = async () => {
    const steps = await inTurn("check", runSteps);

    process.exitCode = checkExit(steps, [docsMapCheck(), invariantsCheck()]);
};

export const commands: Record<string, Command> = {
    check,
    ...Object.fromEntries(PASSTHROUGH.map((trigger) => [trigger, passthrough(trigger)])),
};
