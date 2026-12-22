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

const createStatusItems = () => {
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

    runsItem.name = "Joinery: running";
    runsItem.command = "joinery.now.focus";
    runsItem.tooltip = "Background runs still working";
    ticketItem.name = "Joinery: branch ticket";
    ticketItem.command = "joinery.showBrief";
    ticketItem.tooltip = "Show the brief (pnpm issue:brief)";

    return { ticketItem, runsItem };
};

/** Below `joinery.maxRuns` unattended runs, or the owner chose to run this one anyway. */
const underRunLimit = async (number: number, live: Live): Promise<boolean> => {
    const { maxRuns } = settings();
    const working = unattendedWorking(live.runs.values());
    if (working < maxRuns) return true;

    const anyway = "Run anyway";
    const runs = working === 1 ? "1 unattended run is" : `${working} unattended runs are`;

    const answer = await vscode.window.showWarningMessage(
        `#${number} not started: ${runs} already going and joinery.maxRuns is ${maxRuns}. Run it anyway?`,
        { modal: true },
        anyway,
    );

    return answer === anyway;
};

/**
 * Makes the ticket's worktree if it's missing and starts Claude there; a picked ticket opens in a
 * new window. Answers whether an unattended run started, so the caller reloads the runs.
 */
const startTicket = async (
    root: string,
    { number, title }: { number: number; title: string },
    unattended: boolean,
): Promise<boolean> => {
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
        ["claude --bg", () => startRun(settings().claude, path, number, unattended)],
    ]);

    if (!started || unattended) return started;

    await vscode.commands.executeCommand("vscode.openFolder", vscode.Uri.file(path), {
        forceNewWindow: true,
    });

    return false;
};

/** Attaches here when the run works in this window's folder, otherwise opens its worktree. */
const openRun = async (root: string, run: Run): Promise<void> => {
    if (canonical(run.cwd) === canonical(root)) {
        attachTerminal(run);

        return;
    }

    await vscode.commands.executeCommand("vscode.openFolder", vscode.Uri.file(run.cwd), {
        forceNewWindow: true,
    });
};

const showBrief = async (root: string, number: number): Promise<void> => {
    const content = await vscode.window.withProgress(
        { location: vscode.ProgressLocation.Window, title: `Reading #${number}` },
        () => issueBrief(root, number),
    );

    const document = await vscode.workspace.openTextDocument({ content, language: "markdown" });
    await vscode.window.showTextDocument(document, { preview: true });
};

interface Panel {
    now: Tree;
    projects: Tree;
    nowView: vscode.TreeView<Node>;
    projectsView: vscode.TreeView<Node>;
    ticketItem: vscode.StatusBarItem;
    runsItem: vscode.StatusBarItem;
}

/** What one window knows: the branch's ticket, the projects, the runs, and the poll in flight. */
interface Session {
    context: vscode.ExtensionContext;
    root: string | undefined;
    panel: Panel;
    ticket: number | null;
    states: ProjectState[];
    active: string | null;
    live: Live;
    attached: boolean;
    poll: ReturnType<typeof setTimeout> | undefined;
}

const createPanel = (): Panel => {
    const now = new Tree();
    const projects = new Tree();

    return {
        now,
        projects,
        nowView: vscode.window.createTreeView("joinery.now", { treeDataProvider: now }),
        projectsView: vscode.window.createTreeView("joinery.projects", {
            treeDataProvider: projects,
            showCollapseAll: true,
        }),
        ...createStatusItems(),
    };
};

const render = ({ panel, states, active, live }: Session): void => {
    panel.now.show(nowTree(states, active, live));
    panel.projects.show(projectsTree(states, active, live));
    panel.nowView.message = nowMessage(states, live) || undefined;

    const running = [...live.runs.values()].filter((run) => run.state === "working").length;
    panel.runsItem.text = `$(loading~spin) ${running}`;
    if (running > 0) panel.runsItem.show();
    else panel.runsItem.hide();
};

const markSeen = async (session: Session, run: Run): Promise<void> => {
    const { live } = session;
    const known = new Set([...live.runs.values()].map(({ sessionId }) => sessionId));
    const seen = [...live.seen].filter((id) => known.has(id));
    await session.context.globalState.update(SEEN_KEY, [...seen, run.sessionId]);
    session.live = { ...session.live, seen: new Set([...seen, run.sessionId]) };
};

/** In a window on a run's worktree, opens the terminal attached to that run, once. */
const attachHere = async (session: Session, main: string): Promise<void> => {
    if (session.attached || !session.root) return;

    const here = ticketOfWorktree(main, canonical(session.root));
    const run = here === null ? undefined : session.live.runs.get(here);
    if (!run) return;

    session.attached = true;
    await markSeen(session, run);
    attachTerminal(run);
};

const loadRuns = async (session: Session): Promise<void> => {
    const { root, context } = session;
    if (!root) return;
    clearTimeout(session.poll);

    const main = canonical(await mainCheckout(root));
    session.live = {
        runs: runsByTicket(await agents(settings().claude, root), main, canonical),
        now: Date.now(),
        seen: new Set(context.globalState.get<string[]>(SEEN_KEY, [])),
    };
    await attachHere(session, main);
    render(session);

    if ([...session.live.runs.values()].some((run) => run.state === "working")) {
        session.poll = setTimeout(() => void loadRuns(session), POLL_MS);
    }
};

const refresh = async (session: Session): Promise<void> => {
    const { root, panel } = session;

    if (!root || projectIds(root).length === 0) {
        panel.nowView.message = "Open the monorepo to see its workflows.";
        panel.projectsView.message = panel.nowView.message;

        return;
    }

    panel.nowView.message = "Loading…";
    panel.projectsView.message = "Loading…";
    session.ticket = ticketOfBranch(await currentBranch(root));

    if (session.ticket === null) {
        panel.ticketItem.hide();
    } else {
        panel.ticketItem.text = `$(issue-opened) #${session.ticket}`;
        panel.ticketItem.show();
    }

    session.states = await loadProjects(root);
    session.active = activeProject(session.states, session.ticket);
    panel.projectsView.message = undefined;
    await loadRuns(session);
};

const start = async (session: Session, node: Node, unattended: boolean): Promise<void> => {
    const { root } = session;
    if (!root || !node.ticket) return;
    if (unattended && !(await underRunLimit(node.ticket.number, session.live))) return;
    if (await startTicket(root, node.ticket, unattended)) await loadRuns(session);
};

const commands = (session: Session): vscode.Disposable[] => [
    vscode.commands.registerCommand("joinery.refresh", () => refresh(session)),
    vscode.commands.registerCommand("joinery.pick", (node: Node) => start(session, node, false)),
    vscode.commands.registerCommand("joinery.ship", (node: Node) => start(session, node, true)),
    vscode.commands.registerCommand("joinery.attach", async (node: Node) => {
        if (!session.root || !node.run) return;

        await markSeen(session, node.run);
        render(session);
        await openRun(session.root, node.run);
    }),
    vscode.commands.registerCommand("joinery.file", async (node: Node) => {
        const { root } = session;
        if (!root || !node.block) return;

        const { project, ids } = node.block;

        const filed = await steps(`Filing ${ids.join(" + ")}`, [
            ["pnpm workflow:file", () => fileBlocks(root, project, ids)],
        ]);

        if (filed) await refresh(session);
    }),
    vscode.commands.registerCommand("joinery.openIssue", async (node: Node) => {
        if (node.url) await vscode.env.openExternal(vscode.Uri.parse(node.url));
    }),
    vscode.commands.registerCommand("joinery.showBrief", async () => {
        if (session.root && session.ticket !== null) await showBrief(session.root, session.ticket);
    }),
];

export const activate = (context: vscode.ExtensionContext): void => {
    const session: Session = {
        context,
        root: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath,
        panel: createPanel(),
        ticket: null,
        states: [],
        active: null,
        live: { runs: new Map(), now: Date.now(), seen: new Set() },
        attached: false,
        poll: undefined,
    };

    const { nowView, projectsView, ticketItem, runsItem } = session.panel;

    context.subscriptions.push(
        nowView,
        projectsView,
        ticketItem,
        runsItem,
        { dispose: () => clearTimeout(session.poll) },
        vscode.window.registerFileDecorationProvider(unreadDot),
        ...commands(session),
    );

    void refresh(session);
};

export const deactivate = (): void => undefined;
