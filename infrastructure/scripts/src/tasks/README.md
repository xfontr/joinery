# ⏱️ tasks

Runs the root Nx commands and times every task they run into the [`tasks` log](../usage/README.md).
Nx rewrites `run.json` in its cache folder after every command, with each task's start, end and
cache status; this reads it straight after Nx exits.

```sh
pnpm check                    # eslint:lint typecheck test, then docs:map --check and invariants:check
pnpm lint                     # any root Nx command: the subcommand names it, the rest goes to nx
```

| Subcommand | Root command |
| --- | --- |
| `check` | `pnpm check`, whose steps are [`CHECK_STEPS`](./domain/runs.ts) |
| `lint`, `typecheck`, `test`, `build` | The same name, on affected projects |
| `test:coverage`, `unused:check` | Their Nx half; `coverage-report` and `knip` run after |

Output, exit code and Nx's agent detection are unchanged: Nx inherits the terminal. Each call also
records one `scripts` row, so `pnpm check`'s whole wall time is the `tasks check` row's `ms`.

## Sharing the machine

Several worktrees run checks on one laptop, so outside CI:

- **One run at a time.** The Nx step holds `joinery-tasks.lock` in the common `.git`; a second run
  prints whose turn it is and waits. A lock whose process is gone is taken over. Waiting counts
  towards an agent's command timeout and the `scripts` row's `ms`, not towards any task's.
- **As many Nx tasks as the machine has memory for**, unless `--parallel` or `NX_PARALLEL` says
  otherwise. [`@joinery/configs`](../../../../packages/configs/README.md#how-much-of-the-machine-a-check-takes)
  works it out, with Vitest's workers.

A direct `pnpm exec nx …` or `vitest` skips the lock. The lock is hand-written because the npm ones
prove they're alive from a timer, which can't fire while `spawnSync` waits for Nx.

## Structure

```
main.ts             the subcommands, and recording each Nx run's tasks
adapters/lock.ts    taking, taking over and releasing the lock
adapters/nx.ts      spawning nx and docs:map, reading run.json from Nx's cache folder
domain/limits.ts    which runs share the machine, and passing Nx its cap
domain/lock.ts      what a lock holds and what a waiting run prints
domain/runs.ts      run.json to rows, the load figure, check's steps and exit code
```

A `run.json` older than the spawn belongs to an earlier command and records nothing, so an Nx
call that fails before any task starts can't be timed twice.
