# 🤖 `pnpm invariants:check`

The gate for repo rules that hold whoever makes the edit: no lifecycle script, no build step in
`packages/*`, no hand-moved `version`, every package's manifest and export contract, no
one-sided `shared/` file in a Nuxt app, and README tables that match the code. Every finding fails
it. Runs in `pre-commit`, CI and the Claude edit hook (with `--base=HEAD`).

It runs on every edit, so a check belongs here only if it's fast. A whole-repo rule that takes
seconds, such as no unused exports, goes in `pnpm unused:check`, which runs at pre-push and in CI.

| Command | What it does |
| --- | --- |
| `pnpm invariants:check` | Check every manifest, package contract and README table |
| `pnpm invariants:check --base=<ref>` | Also fail on a `version` that moved since `<ref>` |

## Structure

```
index.ts       hands main to run()
main.ts        collects every finding, prints it, fails on any
adapters/      reads manifests, package files, workflows, the README and the boundaries doc; reads a manifest at a git ref
domain/        the bans, the package contracts, the shared/ sides, workflow names and the tag tables
```

## What it checks

| Check | Where | Why |
| --- | --- | --- |
| `preinstall`, `install`, `postinstall`, `prepare`, `prepublish`, `prepublishOnly` | the root and every project manifest | CI installs with `--ignore-scripts`, so one would work locally and do nothing there |
| A `build` script, or `main`, `types`, `typings` or `module` | `packages/*` | Packages export raw source through `exports` |
| Not exactly one `type:*` and one `scope:*` in `nx.tags` | every project manifest | Module boundaries bind on a source tag, so a missing axis goes unconstrained |
| `version` differs from `--base` | every project manifest | Only with `--base`, since a release commit moves every version |
| Name, version, `type`, export targets, peer metadata | `packages/*` | The export contract consumers compile against |
| A `shared/` file reached from only `app/`, or only from `server/`, `tools/`, `modules/` or a `nuxt.config.ts` | every app with a `nuxt.config.ts` | `shared/` is for code both sides use; specs and stories don't count, and a file nothing uses yet passes |
| A `@joinery/nuxt` feature fewer than two apps turn on under `joinery:` | each app's `nuxt.config.ts` and its layers' | A feature lands with its second consumer and moves back into the app at one ([0047](../../../../docs/decisions/0047-shared-nuxt-baseline.md)) |
| An app with a `deploy-<app>.yml` whose `nuxt.config.ts` doesn't load `@joinery/nuxt` | `.github/workflows/` and each app's `nuxt.config.ts` | The module fails a production build with no favicon, so a deployed app without it could ship none |
| A `.vue` file, an `app/`, `components/`, `composables/` or `utils/` dir, or a feature folder without `module.ts` and a spec | `packages/nuxt`, except a feature's `fixture/` app for its e2e | The package changes how an app is built, served and indexed, never what it renders |
| A manifest outside `apps/` that depends on `@joinery/nuxt` | every project manifest | A `modules:` string is not an import, so the boundary lint can't see it |
| A workflow's file isn't its `name` slugged (`Deploy / Portfolio` → `deploy-portfolio.yml`) | `.github/workflows/` | The Actions sidebar is flat and sorts by name, so the category prefix is what groups it |
| The tag tables name the same tags as [`boundaries.ts`](../../../../packages/configs/src/eslint/lib/boundaries.ts) | `docs/concepts/boundaries.md` | `pnpm docs:map` renders it; a new tag needs a re-render |
| Every project is in the README's workspace-layout block | `README.md` | Same, from each project's `description` |

CI passes `--base` on a pull request. `pre-commit` doesn't, since merging `master` brings in release
version bumps.
