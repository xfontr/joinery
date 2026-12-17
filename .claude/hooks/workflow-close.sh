#!/bin/sh
# The PR that closes a workflow ticket carries the block's close; nothing records it after merge.
# Exit 2 blocks the call and hands the message to the model.

# Exit 1 is Claude Code's non-blocking error: the run goes on, and the user sees the warning
command -v jq >/dev/null 2>&1 || { echo "workflow-close.sh: jq is not installed, so this hook checked nothing" >&2; exit 1; }

input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty' 2>/dev/null)
[ -n "$cmd" ] || exit 0

at='(^|[;&|(])[[:space:]]*'
printf '%s' "$cmd" | grep -Eq "$at(gh[[:space:]]+pr[[:space:]]+create|pnpm[[:space:]]+issue:ship)" || exit 0

# A worktree session's branch is in its own cwd; the project dir is the main checkout (#487).
dir=$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)
cd "${dir:-${CLAUDE_PROJECT_DIR:-.}}" || exit 0
issue=$(git branch --show-current | sed -nE 's#^[a-z]+/[^/]+/([0-9]+)-.*#\1#p')
[ -n "$issue" ] || exit 0

snapshot=$(grep -lE "\"number\": $issue," data/workflows/projects/*.snapshot.json 2>/dev/null | head -n 1)
[ -n "$snapshot" ] || exit 0
diary="${snapshot%.snapshot.json}.diary.md"

# A follow-up PR on a ticket whose close already merged has nothing left to record.
closed=$(git show "origin/master:$snapshot" 2>/dev/null \
    | jq -r ".issues[] | select(.number == $issue) | .state")
git show "origin/master:$diary" 2>/dev/null | grep -Eq "^- [0-9-]+ · estimate · #$issue " \
    && [ "$closed" = "closed" ] && exit 0

estimated=$(git diff origin/master...HEAD -- "$diary" | grep -Ec "^\+- [0-9-]+ · estimate · #$issue ")
state=$(git show "HEAD:$snapshot" 2>/dev/null | jq -r ".issues[] | select(.number == $issue) | .state")
[ "$estimated" -gt 0 ] && [ "$state" = "closed" ] && exit 0

id=$(basename "$snapshot" .snapshot.json)
echo "Blocked: #$issue is a ticket in a workflow project, and the PR that closes it closes its block." >&2
echo "Before opening the PR, commit on this branch:" >&2
echo "  - an \`estimate\` line for #$issue in $diary, plus any correction the owner made" >&2
echo "  - \`pnpm workflow:sync $id --close\`, which records #$issue as closed in $snapshot" >&2
echo "  - any unfiled block whose text the work proved wrong, reworded in the project yaml" >&2
exit 2
