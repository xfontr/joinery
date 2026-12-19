# 🤖 Working in this repo

Architecture, boundaries, commands and release rules live in [README.md](./README.md), and every
project has its own README — read those first. This file holds only what no check enforces: lint,
`invariants:check`, `docs:map --check`, the git hooks and the hooks in
[`.claude/settings.json`](./.claude/settings.json) catch the rest, and their messages say the fix.

## Style

- Prettier runs as an ESLint rule, so `pnpm exec eslint --fix` settles formatting. Run it from the
  project's directory: the root has no `eslint` binary.
- `package.json` files are 2-space because pnpm rewrites them that way. Leave them alone.
- Markdown follows the `house-docs` skill.

## Comments

Default to none. **A comment carries one fact that isn't in the code, in one sentence.**
[`0009`](./docs/decisions/0009-comment-discipline.md) has the reasoning and the `comment-cleanup`
skill runs the pass.

- Keep it only if the next reader can't reconstruct it from present state: history, an outside
  constraint, a trap in a type, units, "do not simplify this", a cross-file sync obligation.
- Never restate the code, argue for a decision, repeat a README, address the diff or point at
  another comment.
- A comment claiming how an API or tool behaves must be verified first; if you can't, leave the
  existing wording alone.
- One-line summary on a public function or endpoint: fine.
- A `TODO` or `FIXME` is fine while you work. Before handing over, file it with `pnpm issue:add` and
  delete it; never delete one unfiled.

## Working with the owner

- **Act, don't offer.** When the next step sits inside what the owner asked, do it and say what you
  did. End a turn with a result, not "Should I…?"; ask only at a real fork, before something
  destructive, or before an outward action nobody asked for.
- **A question gets an answer, not edits.** When a message mixes a question and an order, answer
  first, then carry out the order. A question or a brainstorm is answered in chat, not in plan mode.
- **A correction is narrow.** Undo, remove or clean up exactly what was named and nothing beside
  it; when unsure, list what you'll touch before touching it.
- **Other sessions share this checkout.** Never stash, reset, restore or revert a file you didn't
  change. Keep working on your own files and don't stop to ask about theirs.
- **Check a fact before stating it.** `git fetch` before calling a branch missing, the app's README
  or CI before naming its host, `origin/master` before reviewing what may have moved.
- **A ticket says what, not how.** Its acceptance criteria and its lab are what to build; its
  reasoning and constraints are input. Where it contradicts an ADR or the workflow, say so and
  follow the ADR.
- **Answers are short and plain.** Lead with the verdict, a few lines, no jargon, no history the
  owner didn't ask for.

## Things that look reasonable and are wrong here

- **Never write a secret, or a value that changes per environment, into the repo.** Tokens, API
  keys, the user half of a credential, and anything that differs between dev, preview and
  production — or that switches a feature off when unset — are env vars with no default;
  `.env.example` documents the names and nothing else. A public value that is the same in every
  environment, such as a vendor's API base URL or a project ID, is a literal in the config.
- **Never raise git.** Branching, committing, pushing, PRs and releases belong to the user and they
  do not want them suggested, offered, prepared for or asked about. Act on any of it only when
  asked in those words; a `/ship-issue` run's ship step and "finish" (the `finish` skill) are that
  ask. [`docs/guides/change-lifecycle.md`](./docs/guides/change-lifecycle.md) has the branch, commit
  and push rules for when it happens.
- **Never invent structure the repo already solves.** A new file or folder copies the closest
  existing precedent — a huella-legal layer, a developer-portal folder, a scripts
  `domain/`/`adapters/` split — and keeps its naming. A folder shape found nowhere in the repo
  needs the user's agreement first. Naming rules are in
  [`docs/concepts/conventions.md`](./docs/concepts/conventions.md).
- **Never screenshot a feature you built to check it.** Lint, specs and the build are the check.
  Screenshots the work itself calls for, such as benchmark captures or lab pages for the owner's
  review, stay.
- **Never build from a lab without its checklist.** A ticket that names a `/lab/...` path gets its
  `## Lab checklist` comment before any code; `start-issue` step 4 has the shape.
- **Never write a decision report unprompted.** You may ask whether the user wants one. A
  `/ship-issue` run on a `spike` ticket is that ask.

## Dependencies

- **Prefer a maintained library to hand-rolled code.** For a solved problem — parsing, decoding,
  escaping, validation, dates — add the package to the project that needs it, without asking.
- Internal: `"@joinery/x": "workspace:*"`. Every project also has `@joinery/configs` in
  `devDependencies`.
- Shared third-party (nuxt, vue, typescript, vitest, the test utils, playwright, eslint, node
  types, hono):
  `"catalog:"`, pinned once in `pnpm-workspace.yaml`. A catalog change invalidates every project's
  Nx cache.
- Everything else: a version range in the package that needs it.

## Commands

Root `pnpm lint | typecheck | test | build` run on **affected** projects only, as CI and pre-push do.

| Need | Command |
| --- | --- |
| Is my change green? | `pnpm check` — lint, typecheck and test on affected projects with failures inline, then `docs:map --check` and `invariants:check` |
| What an issue says and points at | `pnpm issue:brief [number]` — no number reads it off the branch |
| Why CI is red on a PR | `pnpm ci:failures [pr]` — no PR means the current branch's |
| A new Nuxt app | `pnpm new:app <name> --kind=site\|static\|tool` — never by hand or by copying an app |
| A new worktree that won't lint | `pnpm worktree:prepare <path>`, from an installed checkout |
| One project | `pnpm exec nx <target> @joinery/<name>` |
| What targets a project has | `pnpm exec nx show project @joinery/<name>` |

Reach for `pnpm check` over a bare `nx` call: Nx prints only a log path per failed task when it
detects an agent, and `check` gets the errors inline. Root checks queue across worktrees, so one may
wait for another session's before it starts: give it the ten-minute timeout, and let it wait. Run it once, before handing work over; while iterating, run
only the spec you touched with `pnpm exec vitest run <path>` from its project, since parallel
sessions share one machine.
