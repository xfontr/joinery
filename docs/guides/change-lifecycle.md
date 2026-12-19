# 🔄 A change, end to end

From picking an issue to a released version. Each step links to the hook, script or workflow that
does it.

## 1. Pick the issue

```sh
pnpm issue:pick
```

Creates and checks out `<type>/<area>/<issue number>-<slug>` and assigns you. Later steps read the
issue number from that name: on a hand-made branch without it, commits go untagged at step 2 and
`pre-push` refuses the push at step 3.

[`post-checkout`](../../.husky/post-checkout) and [`post-merge`](../../.husky/post-merge) warn when
`pnpm-lock.yaml` changed, run [`pnpm env:sync`](../../infrastructure/scripts/src/env-sync/README.md)
when a `.env.example` did, and refresh
[`pnpm workflow:sync`](../../infrastructure/scripts/src/workflow/README.md) in the background.

## 2. Commit

| Hook | Does |
| --- | --- |
| [`pre-commit`](../../.husky/pre-commit) | Blocks on a stale `docs/FEATURES.md` or a failing [`invariants:check`](../../infrastructure/scripts/src/invariants/README.md). Runs [`env:sync`](../../infrastructure/scripts/src/env-sync/README.md) if a `.env.example` is staged. Stages [`usage:flush`](../../infrastructure/scripts/src/usage/README.md)'s telemetry |
| [`commit-msg`](../../.husky/commit-msg) | Adds the issue number (`feat: add thing` → `feat: [#50] add thing`), then runs commitlint |

Commitlint is `@commitlint/config-conventional`: lower-case type, and a subject that isn't
capitalised. `feat: add thing` passes; `feat: Add thing` doesn't.

## 3. Push

[`pre-push`](../../.husky/pre-push), in order:

1. Branch name must match `^(hotfix|fix|feature|release)/[^/]+/[0-9]+-.+` and, unless it is
   already on `origin`, be at most 60 characters. `issue:pick` cuts the slug to fit.
2. No new `TODO`/`FIXME` in the pushed commits — file it with `pnpm issue:add` instead.
3. `pnpm audit`, warning only.
4. `pnpm docs:verify` on the whole repo: broken relative links and malformed audits, decisions and
   workflow files. Whole-repo because a link breaks when its target moves.
5. Lint, test and typecheck on affected projects — **in the working tree**, so uncommitted changes
   count.
6. `pnpm unused:check` on the whole workspace, since an export goes unused when its last importer
   changes, not itself ([`knip.config.ts`](../../knip.config.ts)). A spec counts as a user.

[`pnpm docs:drift`](../../infrastructure/scripts/src/drift/README.md) is manual; no hook runs it.

## 4. Ship

`pnpm issue:ship` ([README](../../infrastructure/scripts/src/ship/README.md)) pushes, opens or reuses
the PR, arms auto-merge and waits for checks.

## 5. The PR fills itself in

- [`pr-metadata.yml`](../../.github/workflows/pr-metadata.yml) copies the issue's title, assignees and
  project onto the PR. Needs `PROJECTS_TOKEN`; no-ops on forks.
- [`pr-labeler.yml`](../../.github/workflows/pr-labeler.yml) adds path labels, and
  [`pr-docs-review.yml`](../../.github/workflows/pr-docs-review.yml) posts an advisory docs review.
- [`pr-previews.yml`](../../.github/workflows/pr-previews.yml) keeps one comment with a table of
  every app's preview, rebuilt after each deploy workflow finishes.
- [`pr-lighthouse.yml`](../../.github/workflows/pr-lighthouse.yml) measures each preview against a
  `baseline` preview of `master` that every deploy from `master` refreshes.
- Closing a PR deletes its Actions caches
  ([`pr-cache-cleanup.yml`](../../.github/workflows/pr-cache-cleanup.yml)).

The secrets these workflows need and nothing provisions are in
[`repo-secrets.md`](./repo-secrets.md).

## 6. CI

[`ci.yml`](../../.github/workflows/ci.yml) on every PR and push to `master`:

| Step | Scope | Already run locally? |
| --- | --- | --- |
| `docs:map --check`, `invariants:check` | Whole workspace | Yes, pre-commit |
| `docs:verify`, `unused:check` | Whole workspace | Yes, pre-push |
| `lint`, `typecheck`, `test:coverage`, `build` | Affected | Lint, typecheck and test (without coverage) at pre-push |
| `test:e2e` | Affected, in parallel with `checks` and not required | No |
| Dependency review | The PR's diff | `pnpm audit`, roughly |

So coverage thresholds and builds fail only in CI — and huella-legal typechecks during its build.

On a push to `master`, a second job, `master-health`, opens or updates an issue when the run fails.

Every push also lints the workflows ([`security.yml`](../../.github/workflows/security.yml)), and
[`security-scorecard.yml`](../../.github/workflows/security-scorecard.yml) grades the repo's
supply-chain practices on `master` into the Security tab.

The `master` ruleset requires a PR with no review. Required checks: `checks` and
`dependency-review` from CI, `huella-legal / deploy` from the Netlify workflow, plus SonarCloud.

## 7. Production

Every app with a `deploy-<app>.yml` is watched from its latest GitHub deployment:
[`monitor-uptime.yml`](../../.github/workflows/monitor-uptime.yml) hourly and
[`monitor-links.yml`](../../.github/workflows/monitor-links.yml) weekly over each sitemap's pages
([0048](../decisions/0048-production-monitoring.md)).

## 8. Release

Merging isn't releasing. Run the **Release** workflow by hand; see
[versioning](../concepts/versioning.md).
