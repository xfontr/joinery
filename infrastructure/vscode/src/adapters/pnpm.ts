import { parseReport, type NextReport } from "../domain/next.ts";
import { run } from "./run.ts";

export const workflowNext = async (
    root: string,
    id: string,
): Promise<NextReport | { problem: string }> => {
    const outcome = await run("pnpm", ["--silent", "workflow:next", id, "--json"], root);
    return outcome.ok ? parseReport(outcome.stdout) : { problem: outcome.problem };
};

export const issueBrief = async (root: string, number: number): Promise<string> => {
    const outcome = await run("pnpm", ["--silent", "issue:brief", String(number)], root);
    return outcome.ok ? outcome.stdout : `pnpm issue:brief ${number} failed: ${outcome.problem}`;
};
