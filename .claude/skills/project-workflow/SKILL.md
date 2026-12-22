---
name: project-workflow
description: "Run a multi-ticket effort (a site rebuild, a new site, a launch) through docs/workflows: start, file, place, sync and report. Use when asked to start, plan, ticket, organise or report on a project tracked on the portal's Workflows page, to answer \"where are we\" or \"what can I take\", or to build a new website or redesign or rebuild an existing one."
---

# Running a project through a workflow

The shape, the status rules and the file format are in
[`docs/workflows/README.md`](../../../docs/workflows/README.md). Read it first. This file is the order
to do things in and the traps.

## 0. Answering "where are we" and "what can I take"

Run `pnpm workflow:next <id>`, which reads GitHub live; never answer from memory or an old
snapshot. Report three lines: what waits on the user, the top of *Ready*, the blocked count. For
the picture, `pnpm workflow:sync <id>` and `/workflows/<id>` in the portal. A *Can file now*
section gets filed before answering (step 2). Never tune anything to how many agents are running.

## 0.5 When a ticket ships

Once a workflow ticket's PR is open with auto-merge armed, or merged, close the turn with this
report from `pnpm workflow:next <id>`. Until the merge lands, name what it will open.

```md
✅ #584 Page shell is done — PR #614, merged.

**Next:** #585 Shell, contact, errors — fresh agent.
**In parallel:** #585 + #587. Hold #586 until the pages it sweeps exist.
```

- **Next** is the top of *Ready*, the one that unblocks most. Recommend **this session** only when
  that ticket was blocked by the one that just shipped, builds on the files it touched, and the
  session is still short. Otherwise, and for every parallel ticket, recommend a **fresh agent**:
  `/ship-issue <n>` or `start-issue` in a new session, each parallel one in its own worktree
  (`pnpm worktree:prepare`).
- **In parallel** lists the *Ready* tickets that can run together, leaving out any two that rewrite
  the same files (a shared one-line list doesn't count). A sweep over every page runs after them.
- Owner tickets waiting on the user go on their own line, before Next.

## 1. Starting a project

1. Pick the template: `new-website` (from nothing), `website-rebuild` (old content and URLs come
   along) or `custom` (anything else; see [Drafting a map](#15-drafting-a-map-for-a-custom-project)).
   Ask what the code can't tell you: the audience, the first page readers land on, which features
   are wanted, and the ticket size (`block` when a person reviews every PR, `supervised` under a
   review pipeline, `fast` when nobody reviews). Each feature's `summary` and `lessons` is the
   question, asked the same way for every feature.
2. Write `data/workflows/projects/<id>.yaml` from [`huella-legal.yaml`](../../../data/workflows/projects/huella-legal.yaml),
   or let the portal's new-project wizard under `pnpm dev` write it. Set `switches` only where they
   differ from the template's default; a blog is a page, not a switch. Project-only features go in
   `extras` with their `dependsOn`. Set `ticketSize` unless it is `block`. By hand, also open
   `<id>.diary.md` with [`marina-roustan.diary.md`](../../../data/workflows/projects/marina-roustan.diary.md)'s
   header.
3. `pnpm workflow:setup <id>` prints the milestone and labels; show the user and run it with `--yes`
   only on their go. Re-run it after switching a feature on.

## 1.4 Adding the pages

Every page template, custom page and blog goes in `extras`, typed `page-template`, `custom-page`,
`blog` or `blog-comments`. **A page on a template is not an extra**: pages sharing a layout are one
`page-template` whose `summary` names them; a page written in code is a `custom-page`. Comments are
set up once, by the first blog. Show the user the list before filing, since each extra is a block. A page that fits no type is an ordinary extra and a lesson for the template.

## 1.5 Drafting a map for a custom project

A `custom` project starts with five recommended blocks from the template — `error-pages`,
`build-review`, `ai-review`, `docs-update` and `go-live` — and the rest of its map is the project
file's `extras`, which you draft and the user checks. Switch a recommended block off only where it
can't apply, such as `error-pages` on a dev-only tool or a package, with a one-line comment above
the switch saying why; never redraw one as an extra, since an extra can't reuse a template id.
Read the repo first, then ask only what the code can't tell you: what it is for, who uses it, what
done looks like, and what is still undecided.

1. **One block per thing an agent can finish and a check can verify**, at most 13 points on the
   [complexity scale](../../../docs/workflows/README.md#complexity). Anything bigger gets suggested
   `tickets` or becomes two blocks.
2. **Every open question is a `spike`, and every call only the user can make is an `owner` block**,
   such as a provider or an API shape. Build blocks that depend on the answer go in
   `dependsOn`, so filing waits for them.
3. **Every block has `doneWhen`**, written as checks rather than tasks, and a `reuse` naming the
   precedent to copy — a package, a script folder, a layer — with a path that exists. Copy is
   written in place as the page is built and reviewed by the owner on that page, never approved
   up front as a list in the ticket.
4. **Write lessons only from issues that happened**, with their numbers. Leave them out rather than
   inventing any.
5. **Stages are `plan`, `build` and `ship`.** The template's `go-live` owner block needs every other
   `ship` block, so the release is a decision too; never add a second one.

Show the user the map in the portal at `/workflows/<id>` before running `workflow:setup`, and
change the file until they agree with it. If a second project of the same kind turns up, its map
becomes a template.

## 1.6 Every build ends in a review

Every template has a `build-review` owner block waiting on every build block. When the build
closes, prepare the overview its `doneWhen` asks for; the user makes the calls or settles it as
skipped. Never settle it yourself.

Two AI reviews use the tools [`0043`](../../../docs/decisions/0043-impeccable-for-ai-made-designs.md)
sets up: `lab-review` runs Impeccable over every lab direction before `design-approval`, and
`ai-review` runs Impeccable on every page and no-ai-slop on every string before `go-live`. Both
list findings for the owner and change nothing themselves. `custom` carries only `ai-review`.

## 2. Filing a block

File everything the map says can be filed, never one block at a time. After any filing, close or
merge, run `pnpm workflow:file <id>` with no block; with `--yes` it files round after round until
nothing more opens.

1. `pnpm workflow:file <id> <block>` files one block. It prints the tickets, their labels and their blocked-by links
   without writing anything. Under a `ticketSize` other than `block` it is one ticket for the
   block and the others its size bundles it with, filed whole or not at all. It refuses a block still waiting on an open `spike` or `owner` block,
   because that decision can still change what the tickets say (#208, #242 → #299).
2. When a block has no suggested `tickets` in the template, the command drafts one from its title
   and `doneWhen`. If that would be too thin for an agent to act on, add `tickets` to the template
   first; the next project inherits them.
3. Show the user the dry run. Filing is outward-facing.
4. `pnpm workflow:file <id> --yes`, which re-syncs.

A dependency that turns up later is added on GitHub, on the issue's *Relationships* panel or with
`gh issue edit <n> --add-blocked-by <m>`, not in the project file. After filing, GitHub wins.

## 2.5 Redrafting once the design is approved

The map is drafted from the idea a project starts with, and the lab changes that idea. Once the user
picks a direction, and before `design-approval` closes, re-read every build block against the
approved lab and the decision reports. Where the two differ, the design wins (#479 built
the old plan and was thrown away).

| Block is | Do |
| --- | --- |
| Unfiled | Rewrite it in the project yaml, naming its lab page, then file it |
| Filed, not started | Edit the issue's body and criteria with `gh issue edit`, since GitHub wins after filing; close it as not planned if the design dropped it |
| In flight | Ask the user: re-scope it, or let it finish and file a follow-up |
| Closed | Never reopen it; file a follow-up if the design changed what it built |

A block the design added and the map lacks becomes an `extra`, and a lesson for the template.

## 3. Placing unsorted tickets

`pnpm workflow:sync` fails listing milestone issues with no usable `cap:` label, and open issues with
the project's area label but no milestone — `pnpm issue:add` sets none, so that's where the user's
own tickets land.
Propose a capability for each in a table (issue, title, proposed `cap:`, why). After the user
confirms, add them with `gh issue edit <n> --milestone "<Milestone>" --add-label cap:<id>` and sync
again.

A ticket that fits no capability is either an `extra` for this project, or a lesson for the
template. Say which.

## 4. Sign-offs and settling

- An `owner` block is the user's call, never yours. The user approves it by closing its ticket on
  GitHub, or by saying so, and then you write it in `settled`. Never close or settle one on your own
  call, and don't file an owner ticket the user would rather settle. Scope sign-off is off by
  default: the user approved every one, so never switch it on unasked.
- Use `settled` with a one-line note and an `on:` date when a block was done or deliberately
  skipped without a ticket of its own, so the replay counts it from that day. Never settle
  something only to raise the %.

## 5. Feeding the template

Anything the template didn't ask for (a late feature, a provider swap, a redo, a missing
dependency) goes into the template as a block, a `dependsOn` or a `lessons` entry with the issue
numbers.

## 6. Abandoning a project

When the user drops a project, run `pnpm workflow:drop <id>` and show them what closes and what
stays. Only on their go, add `--yes`, then delete the project from its Settings page. In that order,
because `drop` reads the milestone from the project file. It closes as not planned and never deletes;
anything started or closed stays.

## 7. Keeping the diary

Every project has a `<id>.diary.md`. Append one line in the
[diary's shape](../../../docs/workflows/README.md#diary), dated from `date +%F`, when:

- the PR that closes a ticket is about to open (an `estimate` line). That PR closes the block: commit
  the line, `pnpm workflow:sync <id> --close` and any unfiled block the work proved wrong to its branch
  before `gh pr create` or `pnpm issue:ship`, never after the merge. `workflow-close.sh` refuses
  the PR otherwise;
- the user corrects or complains about the workflow, the tooling or your output, or says something
  went well, logged as it happens;
- the map, a ticket's text, a rule or a command turns out wrong, or plainly works.

Only lines that say something worked or went wrong. Findings belong in the report or the commit.
Never praise your own work.

## The design stage of a website rebuild

What the `website-rebuild` design capabilities expect, learned on Huella:

- **Data before taste.** The content audit and feature inventory close before any direction is
  drawn. Every element on an approved page should trace to an audit row.
- **Design in code** with dev-only `/lab` pages on real content, two or three directions under
  `/lab/attempts/`, reviewed as screenshots at 390, 768 and 1280 px. No Figma or Penpot.
- **Brand from the live site's computed styles** (`pnpm brand:extract <url>…`), then semantic
  tokens with a contrast table (`pnpm brand:contrast <main.css>`), and the raw-palette lint ban
  from day one. Copy
  [`apps/huella-legal/layers/design`](../../../apps/huella-legal/layers/design) and its
  `eslint.config.ts` rule.
- **The lab is a design, not code.** Production components are rebuilt on Nuxt UI from it, never
  copied.

## Verify

```sh
pnpm workflow:sync <id>
pnpm workflow:next <id>
pnpm exec nx collect @joinery/developer-portal   # invariants include every workflow file's rules
```
