# 🔎 docs-review

The two ends of the advisory docs review in
[`pr-docs-review.yml`](../../../../.github/workflows/pr-docs-review.yml): what the model reads, and
the PR comment it leaves. Run by that workflow only; both commands need GitHub Actions' env.

| Command | Reads | Does |
| --- | --- | --- |
| `pnpm docs-review:prepare` | `BASE_SHA`, `HEAD_SHA` | Writes the changed files, the public-surface diff and the bounded docs to `.github/docs-review-context/`, and sets `eligible` |
| `pnpm docs-review:comment` | `RESPONSE_FILE`, `PR_NUMBER`, `GITHUB_REPOSITORY`, `GH_TOKEN` | Keeps one marked comment on the PR: posts or edits it on findings, removes it on `NO_DOCUMENTATION_DRIFT` |

Run both from `infrastructure/scripts`.

## Structure

```
main.ts                both commands
adapters/git.ts        changed files, binary check, the diff
adapters/actions.ts    step outputs, the run summary, annotations
adapters/comments.ts   the PR's comments through `gh api`
domain/context.ts      which files count, which docs go in, the character budget
domain/comment.ts      what one answer does to the marked comment
```

## When it skips

| Condition | Bound (in [`main.ts`](./main.ts)) |
| --- | --- |
| No changed file is a public surface | `isPublicSurface` in [`context.ts`](./domain/context.ts) |
| The relevant diff is too long | 60 000 characters |

The docs are never skipped for size: past 30 000 characters, each long file is cut to an equal share
so every applicable one still appears.
