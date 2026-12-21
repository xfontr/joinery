import * as vscode from "vscode";
import { projectIds } from "./adapters/files.ts";
import { currentBranch } from "./adapters/git.ts";
import { issueBrief, workflowNext } from "./adapters/pnpm.ts";
import { ticketOfBranch } from "./domain/branch.ts";
import {
    activeProject,
    nowMessage,
    nowTree,
    projectsTree,
    type Node,
    type ProjectState,
} from "./domain/tree.ts";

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
        if (node.url) item.contextValue = "ticket";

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
    let ticket: number | null = null;

    ticketItem.name = "Joinery: branch ticket";
    ticketItem.command = "joinery.showBrief";
    ticketItem.tooltip = "Show the brief (pnpm issue:brief)";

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

        const states = await loadProjects(root);
        const active = activeProject(states, ticket);

        now.show(nowTree(states, active));
        projects.show(projectsTree(states, active));
        nowView.message = nowMessage(states) || undefined;
        projectsView.message = undefined;
    };

    context.subscriptions.push(
        nowView,
        projectsView,
        ticketItem,
        vscode.commands.registerCommand("joinery.refresh", refresh),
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
