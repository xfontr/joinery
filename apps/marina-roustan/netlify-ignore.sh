#!/usr/bin/env bash
# Exits 0 when nothing Marina Roustan's build reads changed between two commits, 1 otherwise.
# Usage: netlify-ignore.sh <from> <to>, run from anywhere in the repo.

set -uo pipefail

from="${1:-}"
to="${2:-}"

cd "$(git rev-parse --show-toplevel)" || exit 1

# A push's own range says nothing about what the PR changes as a whole.
if [[ "${CONTEXT:-}" == "deploy-preview" ]]; then
    base="${NETLIFY_IGNORE_BASE:-}"
    if [[ -z "$base" ]]; then
        git fetch --quiet --no-tags origin master || exit 1
        base=FETCH_HEAD
    fi
    from="$(git merge-base "$base" "$to")" || exit 1
fi

# GitHub sends an all-zero `before` on a new branch, so an unusable range builds rather than skipping.
if [[ -z "$from" || -z "$to" || "$from" == "$to" ]] || ! git cat-file -e "$from^{commit}" 2>/dev/null; then
    exit 1
fi

# The posts and pages are Markdown under content/, so only the app's own docs are left out.
git diff --quiet "$from" "$to" -- \
    apps/marina-roustan \
    package.json \
    pnpm-lock.yaml \
    pnpm-workspace.yaml \
    .nvmrc \
    .github/workflows/deploy-marina-roustan.yml \
    ":(exclude,glob)apps/marina-roustan/*.md" \
    ":(exclude,glob)**/*.spec.ts" \
    ":(exclude,glob)**/*.test.ts" \
    ":(exclude,glob)**/*.stories.ts" \
    ":(exclude,glob)**/src/testing/**" \
    ":(exclude,glob)**/vitest.config.ts" \
    ":(exclude,glob)**/vitest.setup.ts" \
    ":(exclude,glob)**/eslint.config.ts" \
    ":(exclude)apps/marina-roustan/e2e" \
    ":(exclude)apps/marina-roustan/playwright.config.ts" \
    ":(exclude)apps/marina-roustan/tsconfig.e2e.json"
