# 🧩 @joinery/vscode

A VS Code panel over the workflow projects in [`data/workflows/projects`](../../data/workflows/projects),
installed locally. It holds no workflow rule: every row comes from `pnpm workflow:next <id> --json`.
[`0050`](../../docs/decisions/0050-vscode-extension.md) has the why and the scope.

```sh
pnpm vscode:install     # from the repo root: bundle, package and install the .vsix
```

## What it shows

| Where | Shows |
| --- | --- |
| *Now* view | The owner's tickets across projects on top, then each project's tickets waiting on you or in flight, the branch's project first |
| *Projects* view | Every project, its icon its most urgent queue, with *Waiting on you*, *In flight*, *Ready*, *Can file* and *Blocked* under it |
| Status bar | The branch's ticket; a click opens `pnpm issue:brief` |

A ticket row's inline action opens its issue. The view title's refresh button reruns every
`workflow:next`; nothing refreshes on its own.

## Layout

```
src/extension.ts   the views, commands and status bar
src/adapters/      pnpm, git and the project files
src/domain/        the rows built from the JSON, free of the VS Code API
```

## Gotchas

- It reads the first workspace folder, so open the repo root or a worktree of it.
- `pnpm`, `git` and `gh` must be on the `PATH` VS Code was started with.
- vsce rejects a scoped name, so `package` stages the manifest in `dist/vsix` as `joinery`.
