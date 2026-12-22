---
name: finish
description: "Commit the branch's work, push it, open the PR and arm auto-merge, in one go and without asking. Use when the owner says \"finish\", \"finish it\", \"finish this\" or \"finish and ship\", or spells the chain out: \"commit push pr automerge\", \"commit and push and open a pr\", \"commit everything, push, pr\", \"you know the drill\". Those words are the ask CLAUDE.md requires before touching git."
---

# 🏁 Finish

"Finish" means commit, push, open the PR and set it to auto-merge, now and with no questions.
[`pnpm issue:ship`](../../../infrastructure/scripts/src/ship/README.md) does everything after the commit.

## Steps

1. **Check the branch.** Work from the checkout the work is in; a worktree session's branch is
   in its own directory. It must match `^(hotfix|fix|feature|release)/[^/]+/[0-9]+-.+`. On
   `master` or a branch that doesn't match, file an issue for the work with the
   [`github-issue`](../github-issue/SKILL.md) skill, run `pnpm issue:pick <N> --type=<type>` and
   carry on from there; the uncommitted work comes along.
2. **Close the workflow block, if there is one.** When the branch's issue is in a
   `data/workflows/projects/*.snapshot.json`, the PR must carry an `estimate` line for it in the
   project's diary and `pnpm workflow:sync <id> --close`.
   [`workflow-close.sh`](../../hooks/workflow-close.sh) blocks the ship without them.
3. **Already pushed with nothing left to commit?** Go straight to step 6.
4. **Run `pnpm check` once**, with a long timeout. If it fails, fix the problem when it's in this
   branch's work. Otherwise stop and report it in one line.
5. **Commit** everything in the working tree, other sessions' changes included, unless the owner
   said "only your files" (then whole files you changed, never single hunks). Never commit
   `.wrangler/`, scratch or probe files, or secrets. Use one Conventional Commit per logical
   change, shaped `type(<area>): [#N] subject`, where `<area>` is the branch's middle segment. The
   type is lower-case and the subject isn't capitalised. End the message with the session's
   attribution line.
6. **Ship:** `pnpm issue:ship`. It pushes, opens the PR (or reuses the open one), arms auto-merge
   and watches the checks. It opens a new PR with `--fill`, which copies the commit messages into
   the body, so then run `gh pr edit --body` with a short summary, `Closes #N` and the PR
   attribution line.
7. **Report** the PR link and how the checks went, in two lines. When step 2 found a workflow block,
   end with the *When a ticket ships* report from the
   [`project-workflow`](../project-workflow/SKILL.md#05-when-a-ticket-ships) skill.

## Rules

- Don't ask before any step; saying "finish" was the go-ahead.
- Never merge by hand, use `--admin` or skip hooks with `--no-verify`, unless the owner asks for it
  in this message ("bypass rules and merge", "no verify").
- A side problem that isn't this branch's work gets one line, not a detour.
- A red check after the push: run `pnpm ci:failures`. Fix it on the same branch when it's this
  branch's work, then run `pnpm issue:ship` again.
