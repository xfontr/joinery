# 🧩 @joinery/vscode

A VS Code panel over the workflow projects in [`data/workflows/projects`](../../data/workflows/projects),
installed locally. It holds no workflow rule: every row comes from `pnpm workflow:next <id> --json`,
and every run is a Claude Code background session from `claude agents --json`.
[`0050`](../../docs/decisions/0050-vscode-extension.md) has the why and the scope.

```sh
pnpm vscode:install     # from the repo root: bundle, package and install the .vsix
```

## What it shows

| Where | Shows |
| --- | --- |
| *Now* view | The owner's tickets across projects on top, then each project's tickets waiting on you or in flight, the branch's project first; above it, the counts and the runs working or finished |
| *Projects* view | Every project, its icon its most urgent queue, with *Waiting on you*, *In flight*, *Ready*, *Can file* and *Blocked* under it |
| A ticket with a run | The run's `state`, kind and age; a blue dot once it's `done` and you haven't attached since |
| Status bar | The branch's ticket, a click opens `pnpm issue:brief`; the runs still working |

## Actions

Each inline action runs what you'd type in a terminal, and nothing else.

| Row | Action | Runs |
| --- | --- | --- |
| *Can file* | File this block | `pnpm workflow:file <id> <block…> --yes` |
| *Ready* | Pick | `git worktree add .claude/worktrees/<n>-<slug> origin/master`, `pnpm worktree:prepare <path>`, `claude --bg -n "#<n>" "/start-issue <n>"`, then a new window on the worktree |
| *Ready* | Run unattended | The same with `"/ship-issue <n>"` and the repo's MCP servers pre-approved, so it never stops on their prompt |
| A ticket with a run | Open its window and attach | A new window on the worktree, which opens a `claude attach <session>` terminal |
| Any ticket | Open the issue | Its GitHub page |

A window opened on a run's worktree attaches to that run by itself. The refresh button reruns every
`workflow:next`; only the runs refresh on their own, every 15 s while one is working.

## Settings

| Setting | Default | Does |
| --- | --- | --- |
| `joinery.claudePath` | `claude` on `PATH` | The binary every run uses |
| `joinery.maxRuns` | `1` | Unattended runs working at once before *Run unattended* asks first |

## Layout

```
src/extension.ts   the views, commands and status bar
src/adapters/      pnpm, git, claude and the project files
src/domain/        the rows built from the JSON and the runs matched to tickets, free of the VS Code API
```

## Gotchas

- It reads the first workspace folder, so open the repo root or a worktree of it.
- `pnpm`, `git` and `gh` must be on the `PATH` VS Code was started with; `claude` usually isn't,
  so set `joinery.claudePath` to `~/.local/bin/claude`.
- `claude agents --json --cwd` returns nothing, so runs are matched to tickets by their worktree
  folder's number.
- There's no "needs you" state: a run stuck on a prompt still reports `working`.
- The sessions already attached to are the one thing it stores, in VS Code's global state.
- vsce rejects a scoped name, so `package` stages the manifest in `dist/vsix` as `joinery`.
