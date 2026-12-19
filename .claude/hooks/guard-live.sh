#!/bin/sh
# ship-issue agents run unattended, so reaching a real system or rewriting shared history is refused
# here rather than trusted to a prompt. Exit 2 blocks the call and hands the message to the model.
# Discarding uncommitted work asks the owner instead: sessions share one checkout, so a stash or a
# reset takes other sessions' edits with it.

# Exit 1 is Claude Code's non-blocking error: the run goes on, and the user sees the warning
command -v jq >/dev/null 2>&1 || { echo "guard-live.sh: jq is not installed, so this hook checked nothing" >&2; exit 1; }

input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty' 2>/dev/null)
[ -n "$cmd" ] || exit 0

block() {
    echo "Blocked: $1" >&2
    echo "Ask the user to run it themselves if it's really needed." >&2
    exit 2
}

mode=$(printf '%s' "$input" | jq -r '.permission_mode // empty')
agent=$(printf '%s' "$input" | jq -r '.agent_id // empty')

# Docs don't say whether `ask` still prompts under bypass or inside a subagent, so those block.
ask() {
    if [ -n "$agent" ] || [ "$mode" = bypassPermissions ] || [ "$mode" = dontAsk ]; then
        block "$2"
    fi
    jq -n --arg reason "$1" '{hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: $reason
    }}'
    exit 0
}

# Anchored to where a command starts, so a heredoc or a message that only mentions one passes; a
# shell, xargs or env wrapper starts a command too
at='(^|[;&|(]|(sh|bash|zsh)[[:space:]]+-c[[:space:]]+["'"'"']?|(xargs|env)[[:space:]]+)[[:space:]]*'

# Options before the subcommand, as in `git -C ../x push`
git='git([[:space:]]+-[Cc][[:space:]]+[^[:space:];&|]+|[[:space:]]+-[^[:space:];&|]+)*[[:space:]]+'

matches() {
    pattern=$1
    printf '%s' "$cmd" | grep -Eq "$at$pattern"
}

runner='(npx[[:space:]]+|pnpm[[:space:]]+(exec[[:space:]]+|dlx[[:space:]]+)?)?'

if matches 'pnpm[^;&|]*[[:space:]](run[[:space:]]+)?start([[:space:];&|)]|$)' ||
    matches "${runner}nux[ti][[:space:]]+preview"; then
    block "a production server reads real credentials and talks to real vendors; use dev mode."
fi

push="${git}push[^;&|]*"

if matches "$push[[:space:]](-[a-zA-Z]*f[a-zA-Z]*|--force|--force-with-lease)([=[:space:]]|\$)" ||
    matches "$push[[:space:]][+][^[:space:];&|]"; then
    block "force-pushing rewrites history other runs may have built on."
fi

if matches "$push[[:space:]:]master([[:space:];&|]|\$)"; then
    block "master only moves through a merged PR."
fi

if matches '(curl|wget|xh|http)[[:space:]].*(huellalegal\.com|/wp-json)' ||
    matches 'node[[:space:]].*fetch\(.*(huellalegal\.com|/wp-json)'; then
    writes='(-X|--request|-d|--data|-F|--form|-T|--upload|-u[[:space:]]|--user|[Aa]uthorization|--json|--post|POST|PUT|PATCH|DELETE|method)'
    if printf '%s' "$cmd" | grep -Eq "$writes"; then
        block "requests to the live WordPress site; use the fixtures and fakes instead."
    fi
    ask "A read-only request to the live WordPress site: only the owner can approve it." \
        "requests to the live WordPress site; use the fixtures and fakes instead."
fi

discard="discarding uncommitted work, other sessions' edits included; commit a WIP or use a worktree."

if matches "${git}reset[^;&|]*[[:space:]]--hard" ||
    matches "${git}stash([[:space:]]+-[^;&|)]*)?[[:space:]]*([;&|)]|\$)" ||
    matches "${git}stash[[:space:]]+(push|save|pop|apply|drop|clear)" ||
    matches "${git}checkout[^;&|]*[[:space:]](--|\.|-f|--force)([[:space:];&|)]|\$)" ||
    matches "${git}switch[^;&|]*[[:space:]](-f|--force|--discard-changes)([[:space:];&|)]|\$)" ||
    matches "${git}clean[^;&|]*[[:space:]]-[a-zA-Z]*f" ||
    { matches "${git}restore" && ! matches "${git}restore[[:space:]]+(--staged|-S)[[:space:]][^;&|]*\$"; }; then
    ask "Discards uncommitted work, possibly another session's: only the owner can approve it." "$discard"
fi

exit 0
