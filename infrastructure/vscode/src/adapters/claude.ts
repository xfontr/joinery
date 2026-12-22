import { runName } from "../domain/runs.ts";
import { run, type Outcome } from "./run.ts";

/** Pre-approves the repo's MCP servers, whose prompt stops an unattended run for good (#750). */
const UNATTENDED_SETTINGS = JSON.stringify({ enableAllProjectMcpServers: true });

export const agents = async (claude: string, root: string): Promise<string> => {
    const outcome = await run(claude, ["agents", "--json"], root);

    return outcome.ok ? outcome.stdout : "[]";
};

/** `/start-issue` for a run the owner attaches to, `/ship-issue` for one left alone. */
export const startRun = (
    claude: string,
    worktree: string,
    ticket: number,
    unattended: boolean,
): Promise<Outcome> =>
    run(
        claude,
        [
            "--bg",
            "-n",
            runName(ticket, unattended),
            ...(unattended ? ["--settings", UNATTENDED_SETTINGS] : []),
            unattended ? `/ship-issue ${ticket}` : `/start-issue ${ticket}`,
        ],
        worktree,
    );
