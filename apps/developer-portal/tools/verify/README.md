# ✅ `pnpm docs:verify`

[`tools/verify`](./index.ts) fails on anything the portal would otherwise render broken.
It runs at pre-push and in CI, over the whole repo. The portal shows none of it.

| Check | Fails on |
| --- | --- |
| [`brokenLinks`](../lib/brokenLinks.ts) | A relative link in any tracked `*.md` whose target isn't on disk |
| `auditProblems` | An audit with a bad filename, missing frontmatter, a reused ID or an unknown status |
| `decisionProblems` | A decision with a bad filename, reused number, unknown `status:`/`decision:`, no `issue:` or a dangling `supersededBy:` |
| `workflowProblems` | A workflow file that breaks [the workflow rules](../../../../docs/workflows/README.md) |
