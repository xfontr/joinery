# 🛠 Contributing

Thanks for looking. This is one person's monorepo, so a bug report or a small fix is the most
useful thing you can send; for anything bigger, open an issue first so we can agree on the shape.

## Before you start

| Need | Go to |
| --- | --- |
| A working checkout | [Getting started](./README.md#getting-started), then the [first hour](./docs/guides/first-hour.md) |
| What happens between a commit and a merge | [`change-lifecycle.md`](./docs/guides/change-lifecycle.md) |
| Where a new file goes and what it's called | [`conventions.md`](./docs/concepts/conventions.md) |
| Why something is the way it is | [`docs/decisions/`](./docs/decisions/README.md) |

## Issues

[Open one](https://github.com/xfontr/joinery/issues/new/choose) from a template: **bug** (steps,
expected, actual), **task** (what and why), **spike** (a question that needs a decision) or
**accessibility**. A security hole goes through the [security policy](./SECURITY.md), never an issue.

## Git conventions

Branches match `^(hotfix|fix|feature|release)/[^/]+/[0-9]+-.+`, so `master` can't be pushed, and
[`pnpm issue:pick`](./infrastructure/scripts/src/issue/README.md#pnpm-issuepick) makes one. Commits
are [Conventional Commits](https://www.conventionalcommits.org), and
[`commit-msg`](./.husky/commit-msg) adds the issue number: `feat: [#50] add thing`.
[`change-lifecycle.md`](./docs/guides/change-lifecycle.md) has what `pre-commit`, `pre-push`,
`post-checkout`, `post-merge` and every PR and CI workflow do, in the order they fire. The hooks
only run after `pnpm quick-start`.

## Before you open a pull request

```sh
pnpm check    # lint, typecheck and test on affected projects, then the docs and invariant checks
```

Fill in the [pull request template](./.github/pull_request_template.md). CI runs the same checks
plus the end-to-end suites, and a red check blocks the merge.

## Conduct

Everyone here follows the [code of conduct](./CODE_OF_CONDUCT.md).
