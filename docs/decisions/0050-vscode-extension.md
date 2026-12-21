---
issue: 526
status: implemented
decision: accepted
---

# 🧭 A VS Code extension that files, picks and runs workflow blocks

## Context

The repo is run through three surfaces: the `pnpm` CLIs (`issue:brief`, `check`, `ci:failures`,
`workflow:next`, …), the developer portal and the Claude skills. A custom VS Code extension could
put them a click away inside the editor, but it would be a fourth surface to keep in step with the
others. #526 asks whether to build one and which uses earn it: (a) none, (b) `tasks.json` only,
(c) a thin extension over existing scripts and data, (d) one that also runs agents in worktrees.

## Result

**Build (d), as `infrastructure/vscode`, installed locally, holding no workflow rule of its own.**
Everything it shows or does is a call to a command that already exists, plus one new flag.

| Use | Calls | Version |
| --- | --- | --- |
| *Now* view: every ticket in flight or waiting on the owner, grouped by project, the branch's project first | `pnpm workflow:next <id> --json`, `claude agents --json` | v1 |
| *Projects* view: project → blocks under *Waiting on you*, *In flight*, *Ready*, *Can file*, *Blocked*, each project's icon its worst state | `pnpm workflow:next <id> --json` | v1 |
| A summary line over *Now* (running · finished); no "needs you" count, since a run stuck on a prompt still reports `working` (#750) | the same | v1 |
| A blue dot on a run that finished since the owner last looked | the same | v1 |
| File a block | `pnpm workflow:file <id> <block> --yes` | v1 |
| Pick a ticket → worktree → new window with Claude on `/start-issue` | `git worktree add`, `pnpm worktree:prepare`, `claude --bg`, then `claude attach` in the new window | v1 |
| Run a ticket unattended → the blue dot when it finishes | the same, with `/ship-issue <n>` and the project's MCP servers pre-approved (#750) | v1 |
| Each run's state on its ticket | `claude agents --json`, filtered by `cwd` in the extension, since `--cwd` returns nothing (#750) | v1 |
| Status bar: the branch's ticket, click for its brief; the running count | `pnpm issue:brief` | v1 |
| Red CI on the branch's PR | `pnpm ci:failures` | later |

**The rules stay in the scripts.** Ticket status, queues and what can be filed already exist twice,
in `@joinery/scripts` and the portal, held together by shared spec tables
([workflow README](../../infrastructure/scripts/src/workflow/README.md#rules-written-twice)). The
extension can't import the scripts anyway: `type:tooling` may depend only on `type:config`
([`boundaries.ts:34`](../../packages/configs/src/eslint/lib/boundaries.ts)). So `next` gains a JSON
form and the extension renders it.

**Claude Code already runs background sessions**, so the extension doesn't need a runner of its
own. Every run starts as `claude --bg -n "#<n>" "<prompt>"` with the worktree as its working
directory. `claude agents --json` lists each session's `pid`, `cwd`, `kind`, `status` and
`sessionId`. When a window opens on a worktree, the extension looks up that worktree's session and
opens a terminal running `claude attach <sessionId>`. The list of sessions is the only state, so a
reload or a second window loses nothing. `/ship-issue` picks the ticket itself and refuses a dirty
tree, so the extension only makes and prepares the worktree for it.

| File | Change |
| --- | --- |
| [`workflow/domain/queue.ts:62`](../../infrastructure/scripts/src/workflow/domain/queue.ts) | Split `describeQueue` into `groupQueue(issues)`, returning `{ status, tickets: { issue, unblocks }[] }[]` in the current order, and the text formatter over it |
| [`workflow/next.ts`](../../infrastructure/scripts/src/workflow/next.ts) | With `flag("json")` ([`shared/cli.ts:20`](../../infrastructure/scripts/src/shared/cli.ts)), print `{ project, milestone, fileable, queues }` to stdout instead of the note. `fileable` is `fileableNow` ([`domain/filing.ts:544`](../../infrastructure/scripts/src/workflow/domain/filing.ts)) with each block's title |
| [`workflow/README.md`](../../infrastructure/scripts/src/workflow/README.md) | `next --json` in the usage block and the command table |
| `infrastructure/vscode/` (new) | Scaffolded with the `new-package` skill: `package.json` with the extension manifest and tags `type:tooling`, `scope:tooling`; the three wrapper configs copied from `scripts`; `src/extension.ts`; `src/adapters/` (`pnpm.ts`, `git.ts`, `claude.ts`); `src/domain/` (the tree model from the JSON, a session matched to a ticket by `cwd`); README |
| [`infrastructure/README.md`](../../infrastructure/README.md) | A `vscode` row |
| root `package.json` | `vscode:install`: bundle, `vsce package --no-dependencies`, `code --install-extension` |

The VS Code extension for Claude Code bundles its own binary and puts no `claude` on `PATH`;
`claude install` puts one in `~/.local/bin`, which a shell may not have on `PATH` either. The
extension takes the binary from a `joinery.claudePath` setting and falls back to `PATH`.

## Options considered

| Option | Why not |
| --- | --- |
| (a) No extension | The point of #526 is learning the extension API and turning the workflows into a tool that could stand alone. The CLIs stay, and the extension is a thin front over them |
| (b) `tasks.json` only | Runs commands but can't show the map, pass a block or ticket to a command, or follow a run |
| (c) Thin, without agents | Leaves out the use that saves the most typing: ticket → worktree → Claude |
| Embed the portal in a webview | Needs the portal's dev server running, and its pages are built for a browser, not a side panel |
| Import `@joinery/scripts` directly | Breaks the tooling boundary and would bundle Node CLI code into the extension host |
| Track runs in our own state file or with `--output-format stream-json` | Duplicates what `claude agents --json` already reports |
| A separate repository now | The workflow format and scripts live here; splitting is only worth it once a second repo uses them |
| Publish to the Marketplace | A public listing for a tool that only works in this repo. Local `.vsix` install is enough |

## Consequences

The uses above are the scope the owner approved in #665's lab
([`infrastructure/vscode/lab`](../../infrastructure/vscode/lab/index.html)): direction B, a *Now*
view over a *Projects* view, both native tree views. The project's diary line was dropped there. The
build is mapped as a workflow project from that lab. Its suggested order: `next --json` and the
project scaffold first, then the read-only panel, then filing and picking, then unattended runs.
Picking waits on a spike that runs `claude --bg`, `agents --json` and `attach` by hand, since
nothing here has run them yet.

Tripwires:

- **A build step.** VS Code loads JavaScript, so the extension bundles `src/extension.ts` with
  esbuild, the one tooling project with a build. Lint and typecheck run on the TypeScript as
  everywhere else.
- **The manifest needs `publisher` and `engines.vscode`**, and `vscode` is provided by the host, so
  `@types/vscode` is a dev dependency and esbuild marks `vscode` external.
- **`worktree:prepare` runs from an installed checkout**, never from inside the new worktree
  ([its README](../../infrastructure/scripts/src/worktree/README.md)). Worktrees go under
  `.claude/worktrees/<n>-<slug>`, off `origin/master`.
- **One heavy command at a time.** Each `/ship-issue` run calls `pnpm check`. Unattended runs are
  capped by a `joinery.maxRuns` setting, default 1.
- **A run that stops still needs a person.** `/ship-issue` comments on the issue when it halts; the
  panel shows the session's status and doesn't interpret the halt.
- Statuses from `claude agents --json` other than the ones seen (`idle`) are shown as given, not
  mapped.
- Out of scope: other repos, other agents than Claude Code, and editing the workflow YAML from the
  panel.

Revisit if the panel goes unused for a month, or when the workflow format is pulled out of
`data/workflows/` for other repos.

## Confirmation

| Claim | Check |
| --- | --- |
| `next --json` is valid JSON with every queue | `pnpm workflow:next huella-legal --json \| jq '.queues \| length'` |
| Text and JSON share one grouping | A spec on `groupQueue` beside `queue.spec.ts`; the existing `describeQueue` cases still pass |
| The extension respects the boundary | `pnpm exec nx lint @joinery/vscode` |
| It installs and lists the projects | `pnpm vscode:install`, then the Workflows panel lists `huella-legal` |
| Runs are Claude Code's own sessions | `claude agents --json` lists the run the panel shows, with `cwd` `.claude/worktrees/<n>-<slug>` |
