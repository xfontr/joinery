import { existsSync, readFileSync } from "node:fs";
import { availableParallelism, totalmem } from "node:os";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

export interface Machine {
    totalGb: number;
    cores: number;
    chosenGb?: string;
}

export interface Budget {
    tasks: number;
    workers: number;
}

const VARIABLE = "JOINERY_CHECKS_GB";

const SHARE = 1 / 3;

const GB_PER_WORKER = 0.8;

const WORKERS_PER_TASK = 3;
const MAX_TASKS = 3;

const gigabytes = ({ totalGb, chosenGb }: Machine): number => {
    if (!chosenGb?.trim()) return totalGb * SHARE;

    const gb = Number(chosenGb);
    if (Number.isFinite(gb) && gb > 0) return gb;
    throw new Error(`${VARIABLE} is "${chosenGb}"; set it to a number of GB, or leave it blank`);
};

export const checkBudget = (machine: Machine): Budget => {
    const affordable = Math.floor(gigabytes(machine) / GB_PER_WORKER);
    const total = Math.max(1, Math.min(affordable, machine.cores - 1));
    const tasks = Math.min(MAX_TASKS, Math.max(1, Math.floor(total / WORKERS_PER_TASK)));

    return { tasks, workers: Math.floor(total / tasks) };
};

const ROOT_ENV = fileURLToPath(new URL("../../../../../.env", import.meta.url));

const chosenGb = (): string | undefined => {
    if (process.env[VARIABLE]) return process.env[VARIABLE];

    return existsSync(ROOT_ENV) ? parseEnv(readFileSync(ROOT_ENV, "utf8"))[VARIABLE] : undefined;
};

export const localBudget = (): Budget =>
    checkBudget({
        totalGb: totalmem() / 1024 ** 3,
        cores: availableParallelism(),
        chosenGb: chosenGb(),
    });
