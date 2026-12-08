---
name: decision-report
description: Investigate an architectural question against this repo and write the answer up as a decision report under docs/decisions/. Use on "do a spike on this", "spike this", "write a decision report" or "add a decision report". Only when the user asks; never on your own judgement. Filing a GitHub spike issue is the `github-issue` skill, not this one.
---

# Writing a decision report

**"Do a spike" means research plus a file** in `docs/decisions/`. Not an issue (that's
`github-issue`), and not an answer in chat: a terminal summary is a courtesy on top of the file.
[`docs/decisions/README.md`](../../../docs/decisions/README.md) has the sections, the numbering, the
statuses and superseding; this is how to produce one.

## 1. Answer the question first

Do the investigation against the repo before writing a line.

- **Every claim comes from a file you read.** Grep before asserting something is undocumented, read
  the hook before describing what it enforces. Plausible generalities are worse than no report.
- **Question the framing.** The useful result is often that the question was the wrong shape; say
  so, then answer the one that's load-bearing.
- A spike issue's `Decision needed` / `Question` fields become the Context (`gh issue view <n>`).
- Ask the user only what the repo can't tell you: a preference between options equal on the
  evidence, or a constraint only they know.

## 2. Decide whether it earns a file

One question or spike ticket gets one report. Strike every part already answered by the user, the
issue or a precedent copied unchanged; each is one line. If nothing really open is left, and no
later ticket builds on it, write no report and put the answer in the PR.

## 3. Write the file

Copy [`TEMPLATE.md`](../../../docs/decisions/TEMPLATE.md) to `docs/decisions/<NNNN>-<slug>.md`.

- **`NNNN` is the next free number, not the issue's.** `pnpm docs:verify` fails a collision.
- **`issue`** is the issue that raised the question, whatever its label. If none exists, ask
  whether to file one rather than inventing a number.
- **`status`** is `to-implement` unless the change is in the same PR (`implemented`) or the
  finding is a decision not to act (`wont-implement`).
- **Result states what was found**, not a recommendation, in under about 60 lines.
- **Options considered is a table of losers**, each with the specific reason it lost. An option
  nobody would have picked is padding.
- **Confirmation names a check**: a command, test or file that would prove the claim, written even
  while the work is pending.
- **No process narration.** What was tried, built and reverted belongs in the PR; a reverted
  attempt is a row in Options considered.

## 4. Make it executable while `status` is `to-implement`

The next reader is an agent with none of your session, so everything it needs is on the page.
[`0018`](../../../docs/decisions/0018-developer-portal-duplicated-facts.md) is the calibration.

| Obligation | Where |
| --- | --- |
| Every change names its file path and line (`app/pages/projects.vue:35`), plus the symbol, as of the report | Result |
| Independent changes are a table, one row per change, last column the change | Result |
| The order, and why, when one change makes another cheaper or safer | Consequences |
| Tripwires: a hook that blocks the edit, a failure that isn't theirs, what's out of scope | Consequences |
| More than one claim: a `\| Claim \| Check \|` table, a runnable command per row | Confirmation |

The detail replaces discussion; it doesn't stack on it. `implemented` and `wont-implement` reports
owe none of this.

## 5. Close the loop

- Whoever lands or drops the follow-up flips `status:` in the same PR.
- Never comment on the issue; the filename and the PR already link it.
- Closing the issue is outward-facing: show the user first, and only once they confirm it's
  resolved. Usually the PR closes it.
