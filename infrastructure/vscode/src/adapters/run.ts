import { execFile } from "node:child_process";

export type Outcome = { ok: true; stdout: string } | { ok: false; problem: string };

/** Runs a command in the repo; a failure carries the last line it wrote to stderr. */
export const run = (command: string, args: string[], cwd: string): Promise<Outcome> =>
    new Promise((resolve) => {
        execFile(command, args, { cwd, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
            if (!error) {
                resolve({ ok: true, stdout });

                return;
            }

            const lines = stderr.trim().split("\n").filter(Boolean);
            resolve({ ok: false, problem: lines.at(-1) ?? error.message });
        });
    });
