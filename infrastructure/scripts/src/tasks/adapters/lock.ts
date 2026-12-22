import { linkSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { capture } from "../../shared/adapters/exec.ts";
import { git } from "../../shared/adapters/git.ts";
import { unlessMissing } from "../../shared/errors.ts";
import { parseHolder, type Holder } from "../domain/lock.ts";

export const lockPath = (): string =>
    join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "joinery-tasks.lock");

const codeOf = (error: unknown): string | undefined => (error as NodeJS.ErrnoException).code;

const readHolder = (path: string): Holder | undefined => {
    const text = unlessMissing(() => readFileSync(path, "utf8"), undefined);

    return text === undefined ? undefined : parseHolder(text);
};

/** Matches the command too, since the system hands a dead run's pid to an unrelated process. */
const isRunning = ({ pid }: Holder): boolean => {
    const { status, stdout } = capture("ps", ["-p", String(pid), "-o", "command="]);

    return status === 0 && stdout.includes("src/tasks/index.ts");
};

const claim = (path: string, self: Holder): boolean => {
    const draft = `${path}.${self.pid}`;
    writeFileSync(draft, JSON.stringify(self));

    try {
        linkSync(draft, path);

        return true;
    } catch (error) {
        if (codeOf(error) === "EEXIST") return false;
        throw error;
    } finally {
        rmSync(draft, { force: true });
    }
};

const clearDead = (path: string, self: Holder): void => {
    const aside = `${path}.${self.pid}.dead`;

    try {
        renameSync(path, aside);
        const moved = readHolder(aside);
        if (moved && isRunning(moved)) linkSync(aside, path);
    } catch (error) {
        if (codeOf(error) !== "ENOENT" && codeOf(error) !== "EEXIST") throw error;
    } finally {
        rmSync(aside, { force: true });
    }
};

export const takeLock = (self: Holder): Holder | undefined => {
    const path = lockPath();

    while (!claim(path, self)) {
        const holder = readHolder(path);
        if (holder && isRunning(holder)) return holder;
        clearDead(path, self);
    }

    return undefined;
};

export const releaseLock = (pid: number): void => {
    const path = lockPath();
    if (readHolder(path)?.pid === pid) rmSync(path, { force: true });
};
