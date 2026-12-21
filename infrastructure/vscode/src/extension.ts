import { existsSync } from "node:fs";
import * as vscode from "vscode";
import { agents, startRun } from "./adapters/claude.ts";
import { canonical, projectIds } from "./adapters/files.ts";
import { addWorktree, currentBranch, mainCheckout } from "./adapters/git.ts";
import { fileBlocks, issueBrief, prepareWorktree, workflowNext } from "./adapters/pnpm.ts";
import type { Outcome } from "./adapters/run.ts";
import { ticketOfBranch } from "./domain/branch.ts";
import {
    runsByTicket,
    ticketOfWorktree,
    unattendedWorking,
    worktreePath,
    type Run,
} from "./domain/runs.ts";
import {
    activeProject,
    nowMessage,
    nowTree,
    projectsTree,
    type Live,
    type Node,
    type ProjectState,
} from "./domain/tree.ts";

const UNREAD_SCHEME = "joinery-run";
const SEEN_KEY = "joinery.seenRuns";
const POLL_MS = 15_000;

class Tree implements vscode.TreeDataProvider<Node> {
    private nodes: Node[] = [];
    private readonly changed = new vscode.EventEmitter<undefined>();
    readonly onDidChangeTreeData = this.changed.event;

    show(nodes: Node[]): void {
        this.nodes = nodes;
        this.changed.fire(undefined);
    }

    getChildren(node?: Node): Node[] {
        return node ? node.children : this.nodes;
    }

    getTreeItem(node: Node): vscode.TreeItem {
        const open = node.expanded
            ? vscode.TreeItemCollapsibleState.Expanded
            : vscode.TreeItemCollapsibleState.Collapsed;
        const state = node.children.length === 0 ? vscode.TreeItemCollapsibleState.None : open;
        const item = new vscode.TreeItem(
            node.bold ? { label: node.label, highlights: [[0, node.label.length]] } : node.label,
            state,
        );

        item.id = node.id;
        item.description = node.description;
        item.tooltip = [node.label, node.description].filter(Boolean).join("\n");
        if (node.icon) {
            item.iconPath = new vscode.ThemeIcon(
                node.icon.name,
                node.icon.color ? new vscode.ThemeColor(node.icon.color) : undefined,
            );
        }
        item.contextValue = node.contextValue;
        if (node.unread && node.run) {
            item.resourceUri = vscode.Uri.from({
                scheme: UNREAD_SCHEME,
                path: `/${node.run.sessionId}`,
            });
        }

        return item;
    }
}

const loadProjects = async (root: string): Promise<ProjectState[]> =>
    Promise.all(
        projectIds(root).map(async (id): Promise<ProjectState> => {
            const report = await workflowNext(root, id);
            return "problem" in report ? { id, problem: report.problem } : { id, report };
        }),
    );

const unreadDot: vscode.FileDecorationProvider = {
    provideFileDecoration: (uri) =>
        uri.scheme === UNREAD_SCHEME
            ? {
                  badge: "●",
                  color: new vscode.ThemeColor("charts.blue"),
                  tooltip: "Finished since you looked",
              }
            : undefined,
};

const settings = (): { claude: string; maxRuns: number } => {
    const config = vscode.workspace.getConfiguration("joinery");
    return {
        claude: config.get<string>("claudePath") || "claude",
        maxRuns: config.get<number>("maxRuns") ?? 1,
    };
};

const attachTerminal = (run: Run): void => {
    const name = `#${run.ticket}`;
    const open = vscode.window.terminals.find(
        (terminal) => terminal.name === name && terminal.exitStatus === undefined,
    );
    const terminal =
        open ??
        vscode.window.createTerminal({
            name,
            cwd: run.cwd,
            shellPath: settings().claude,
            shellArgs: ["attach", run.sessionId],
        });
    terminal.show();
};

/** Runs each step in turn and stops at the first that fails, with its message. */
const steps = async (title: string, list: [string, () => Promise<Outcome>][]): Promise<boolean> =>
    vscode.window.withProgress(
        { location: vscode.ProgressLocation.Notification, title },
        async (progress) => {
            for (const [label, step] of list) {
                progress.report({ message: label });
                // eslint-disable-next-line no-await-in-loop -- each step needs the one before it
                const outcome = await step();
                if (!outcome.ok) {
                    void vscode.window.showErrorMessage(
                        `${title}: ${label} failed: ${outcome.problem}`,
                    );
                    return false;
                }
            }
            return true;
        },
    );

export const activate = (context: vscode.ExtensionContext): void => {
    const root = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    const now = new Tree();
    const projects = new Tree();
    const nowView = vscode.window.createTreeView("joinery.now", { treeDataProvider: now });
    const projectsView = vscode.window.createTreeView("joinery.projects", {
        treeDataProvider: projects,
        showCollapseAll: true,
    });
    const ticketItem = vscode.window.createStatusBarItem(
        "joinery.ticket",
        vscode.StatusBarAlignment.Left,
        100,
    );
    const runsItem = vscode.window.createStatusBarItem(
        "joinery.runs",
        vscode.StatusBarAlignment.Left,
        99,
    );
    let ticket: number | null = null;
    let states: ProjectState[] = [];
    let active: string | null = null;
    let live: Live = { runs: new Map(), now: Date.now(), seen: new Set() };
    let attached = false;
    let poll: ReturnType<typeof setTimeout> | undefined;

    runsItem.name = "Joinery: running";
    runsItem.command = "joinery.now.focus";
    runsItem.tooltip = "Background runs still working";
    ticketItem.name = "Joinery: branch ticket";
    ticketItem.command = "joinery.showBrief";
    ticketItem.tooltip = "Show the brief (pnpm issue:brief)";

    const render = (): void => {
        now.show(nowTree(states, active, live));
        projects.show(projectsTree(states, active, live));
        nowView.message = nowMessage(states, live) || undefined;

        const running = [...live.runs.values()].filter((run) => run.state === "working").length;
        runsItem.text = `$(loading~spin) ${running}`;
        if (running > 0) runsItem.show();
        else runsItem.hide();
    };

    const markSeen = async (run: Run): Promise<void> => {
        const known = new Set([...live.runs.values()].map(({ sessionId }) => sessionId));
        const seen = [...live.seen].filter((id) => known.has(id));
        await context.globalState.update(SEEN_KEY, [...seen, run.sessionId]);
        live = { ...live, seen: new Set([...seen, run.sessionId]) };
    };

    /** In a window on a run's worktree, opens the terminal attached to that run, once. */
    const attachHere = async (main: string): Promise<void> => {
        if (attached || !root) return;

        const here = ticketOfWorktree(main, canonical(root));
        const run = here === null ? undefined : live.runs.get(here);
        if (!run) return;

        attached = true;
        await markSeen(run);
        attachTerminal(run);
    };

    const loadRuns = async (): Promise<void> => {
        if (!root) return;
        clearTimeout(poll);

        const main = canonical(await mainCheckout(root));
        live = {
            runs: runsByTicket(await agents(settings().claude, root), main, canonical),
            now: Date.now(),
            seen: new Set(context.globalState.get<string[]>(SEEN_KEY, [])),
        };
        await attachHere(main);
        render();

        if ([...live.runs.values()].some((run) => run.state === "working")) {
            poll = setTimeout(() => void loadRuns(), POLL_MS);
        }
    };

    const refresh = async (): Promise<void> => {
        if (!root || projectIds(root).length === 0) {
            nowView.message = "Open the monorepo to see its workflows.";
            projectsView.message = nowView.message;
            return;
        }

        nowView.message = "Loading…";
        projectsView.message = "Loading…";
        ticket = ticketOfBranch(await currentBranch(root));

        if (ticket === null) {
            ticketItem.hide();
        } else {
            ticketItem.text = `$(issue-opened) #${ticket}`;
            ticketItem.show();
        }

        states = await loadProjects(root);
        active = activeProject(states, ticket);
        projectsView.message = undefined;
        await loadRuns();
    };

    const start = async (node: Node, unattended: boolean): Promise<void> => {
        if (!root || !node.ticket) return;

        const { number, title } = node.ticket;
        const { claude, maxRuns } = settings();
        const working = unattendedWorking(live.runs.values());
        if (unattended && working >= maxRuns) {
            const anyway = "Run anyway";
            const runs = working === 1 ? "1 unattended run is" : `${working} unattended runs are`;
            const answer = await vscode.window.showWarningMessage(
                `#${number} not started: ${runs} already going and joinery.maxRuns is ${maxRuns}. Run it anyway?`,
                { modal: true },
                anyway,
            );
            if (answer !== anyway) return;
        }

        const main = await mainCheckout(root);
        const path = worktreePath(main, number, title);
        const make: [string, () => Promise<Outcome>][] = existsSync(path)
            ? []
            : [
                  ["git worktree add", () => addWorktree(main, path)],
                  ["pnpm worktree:prepare", () => prepareWorktree(main, path)],
              ];
        const started = await steps(unattended ? `Running #${number}` : `Picking #${number}`, [
            ...make,
            ["claude --bg", () => startRun(claude, path, number, unattended)],
        ]);
        if (!started) return;

        if (unattended) {
            await loadRuns();
            return;
        }
        await vscode.commands.executeCommand("vscode.openFolder", vscode.Uri.file(path), {
            forceNewWindow: true,
        });
    };

    context.subscriptions.push(
        nowView,
        projectsView,
        ticketItem,
        runsItem,
        { dispose: () => clearTimeout(poll) },
        vscode.window.registerFileDecorationProvider(unreadDot),
        vscode.commands.registerCommand("joinery.refresh", refresh),
        vscode.commands.registerCommand("joinery.pick", (node: Node) => start(node, false)),
        vscode.commands.registerCommand("joinery.ship", (node: Node) => start(node, true)),
        vscode.commands.registerCommand("joinery.attach", async (node: Node) => {
            if (!root || !node.run) return;

            await markSeen(node.run);
            if (canonical(node.run.cwd) === canonical(root)) {
                attachTerminal(node.run);
                render();
                return;
            }
            render();
            await vscode.commands.executeCommand(
                "vscode.openFolder",
                vscode.Uri.file(node.run.cwd),
                { forceNewWindow: true },
            );
        }),
        vscode.commands.registerCommand("joinery.file", async (node: Node) => {
            if (!root || !node.block) return;

            const { project, ids } = node.block;
            const filed = await steps(`Filing ${ids.join(" + ")}`, [
                ["pnpm workflow:file", () => fileBlocks(root, project, ids)],
            ]);
            if (filed) await refresh();
        }),
        vscode.commands.registerCommand("joinery.openIssue", async (node: Node) => {
            if (node.url) await vscode.env.openExternal(vscode.Uri.parse(node.url));
        }),
        vscode.commands.registerCommand("joinery.showBrief", async () => {
            const number = ticket;
            if (!root || number === null) return;

            const content = await vscode.window.withProgress(
                { location: vscode.ProgressLocation.Window, title: `Reading #${number}` },
                () => issueBrief(root, number),
            );
            const document = await vscode.workspace.openTextDocument({
                content,
                language: "markdown",
            });
            await vscode.window.showTextDocument(document, { preview: true });
        }),
    );

    void refresh();
};

export const deactivate = (): void => undefined;
