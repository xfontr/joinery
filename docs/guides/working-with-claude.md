# 🤝 Working with Claude

What a review of about 160 Claude Code sessions in this repo (November to December 2026) showed:
which prompts land the first time, which cost an extra round, and which repeated mistakes are now
guarded against. The rules themselves live in the root [`CLAUDE.md`](../../CLAUDE.md).

## Prompts that land the first time

| Pattern | Example |
| --- | --- |
| A hard cap and an explicit keep/cut list | "Cut A and B, keep every library option, six at most" |
| Old flow, the problem, the new flow | "Today a ticket is marked done after merge; it should be done when the PR opens" |
| Name the source of truth | "Run `nx graph` and match what it shows" |
| Exact before and after strings | `"0 tickets filed · 13 to file"` → `0/13 tickets filed` |
| A process with a decision point | "Make 3–4 HTML mocks; I'll pick one and we iterate" |
| The whole lifecycle with a review gate | "Pick it in a worktree, build it, open it for me uncommitted; I review, then finish" |
| Say who decides | "The ticket is input; now we decide whether it's worth doing" |
| An analogy for the pattern | "Like an installer wizard: steps, then a settings page" |

## Habits that cost a round

| Habit | What happens | Say instead |
| --- | --- | --- |
| A question and an order in one message | One of them gets skipped | "Answer first and wait: how will X work?" |
| "Undo", "remove" or "clean up" with no limit | The change sweeps far wider than meant | "Undo only the nested submenus; keep the collapse button" |
| "Sure" to Claude's own vague proposal | Claude picks its own reading | Restate the result: "centred under the header, not at the bottom" |
| An example that reads as the scope | Only the named project gets the work | "Every project; Huella Legal is just an example" |
| A fact only you know, left out | Two to four rounds on the wrong premise | One line: the host, the audience, what's switched off |
| A list of mixed kinds of task | Fixes, tickets and plans get the same treatment | Tag each item: fix now, ticket, or plan |
| An aside in the middle of a task | It's read as a change request | "(aside, change nothing)" |

## Words Claude acts on

| You say | Claude does |
| --- | --- |
| "finish", or "commit push pr automerge" | The [`finish`](../../.claude/skills/finish/SKILL.md) skill: commit, push, PR, auto-merge, no questions |
| "commit everything" | Every change in the tree, other sessions' included |
| "commit only your files" | Whole files it changed, never single hunks |
| "bypass rules and merge", "no verify" | `--admin` or `--no-verify`, for that diff only |
| "commit first, then try X" | A cheap undo point before an experiment |

## Repeated mistakes and what handles them

| Mistake | Handled by |
| --- | --- |
| Ending a turn on "Should I…?" when the answer is plainly yes | `CLAUDE.md`, *Act, don't offer* |
| Editing when asked a question; plan mode for a brainstorm | `CLAUDE.md`, *A question gets an answer* |
| Widening a narrow correction into a sweep | `CLAUDE.md`, *A correction is narrow* |
| Stashing, resetting or committing another session's work | `CLAUDE.md`, *Other sessions share this checkout*, and [`guard-live.sh`](../../.claude/hooks/guard-live.sh) asks before a stash or a reset |
| Stating a host, a branch or a ticket's status without checking | `CLAUDE.md`, *Check a fact before stating it* |
| Treating a ticket's reasoning as law over an ADR | `CLAUDE.md`, *A ticket says what, not how* |
| Long, jargon-heavy answers | `CLAUDE.md`, *Answers are short and plain* |
| Not building what an approved lab shows | [`lab-checklist.sh`](../../.claude/hooks/lab-checklist.sh) and the `## Lab checklist` comment |
| A workflow PR opened without its diary line and closed block | [`workflow-close.sh`](../../.claude/hooks/workflow-close.sh) |
| `issue:ship` crashing after the merge in a worktree | [`ship`](../../infrastructure/scripts/src/ship/README.md) stays on the branch and fetches `master` |

Notes an agent is told to remember got skipped more often than hooks, which block the action every
time. A mistake that keeps coming back belongs in a hook or a lint rule, not more wording.
