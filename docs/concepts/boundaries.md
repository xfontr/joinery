# 🧱 Why the boundary system exists

Every project has one `type:*` and one `scope:*` tag in its `package.json`, and
[`boundaries.ts`](../../packages/configs/src/eslint/lib/boundaries.ts) turns them into lint rules
that `@nx/enforce-module-boundaries` checks. Apps compose, everything else stays a leaf, and nothing
reaches into another product's scope.

## The tag tables

`pnpm docs:map` renders both from `boundaries.ts`, so never edit them by hand.

<!-- docs:map:type-tags -->
| Tag | May depend on | Who has it |
| --- | --- | --- |
| `type:app` | `type:nuxt`, `type:integration`, `type:observability`, `type:config` | `alba-tomico`, `developer-portal`, `huella-legal`, `marina-roustan`, `portfolio`, `testimonios-para-la-historia`, `wp-editor` |
| `type:nuxt` | `type:integration`, `type:observability`, `type:config` | `nuxt` |
| `type:integration` | `type:config` | `content`, `forms`, `i18n` |
| `type:observability` | `type:config` | `observability` |
| `type:infra` | `type:config` | `translations` |
| `type:tooling` | `type:config` | `scripts` |
| `type:config` | nothing | `configs` |
<!-- /docs:map:type-tags -->

Every project also carries exactly one `scope:*` tag, and both rules apply at once:

<!-- docs:map:scope-tags -->
| Scope | May depend on | Who has it |
| --- | --- | --- |
| `scope:shared` | `scope:shared` | `configs`, `content`, `forms`, `i18n`, `nuxt`, `observability` |
| `scope:alba-tomico` | `scope:alba-tomico`, `scope:shared` | `alba-tomico` |
| `scope:huella-legal` | `scope:huella-legal`, `scope:shared` | `huella-legal` |
| `scope:marina-roustan` | `scope:marina-roustan`, `scope:shared` | `marina-roustan` |
| `scope:portfolio` | `scope:portfolio`, `scope:shared` | `portfolio` |
| `scope:testimonios-para-la-historia` | `scope:testimonios-para-la-historia`, `scope:shared` | `testimonios-para-la-historia` |
| `scope:internal` | `scope:internal`, `scope:shared` | `developer-portal`, `wp-editor` |
| `scope:tooling` | `scope:tooling`, `scope:shared` | `scripts` |
| `scope:infra` | `scope:infra`, `scope:shared` | `translations` |
<!-- /docs:map:scope-tags -->

## Tags, not folders

A folder says where something lives; a tag says what it may import. `translations` (a service apps
call over HTTP) and `scripts` (tooling nothing imports) share `infrastructure/` but get different
tags, so neither can reach the other. Likewise `content`, `i18n` and `observability` all sit in
`packages/` and still can't import each other.

## Why these tags

- `content` and `i18n` share `type:integration`: each wraps a vendor behind a port and a Nuxt
  module. A tag that doesn't list itself is a leaf, so they still can't import each other.
- `observability` keeps its own tag so a future feature package could use integrations without
  being allowed to import telemetry. Instrumentation stays the app's job.

## Scopes

`scope:shared` may depend only on itself. Every other scope may depend on itself and
`scope:shared`, so one product's code can never be imported by another product.

## No reserved rows

A tag gets its row with its first project, never before. Rows written ahead of time (`type:feature`,
`type:domain`) encoded guesses and were deleted.

## Choosing a tag for a new project

Ask what it may legitimately import and what would break if something imported it back — not which
layer it feels like. The [`new-package`](../../.claude/skills/new-package/SKILL.md) skill has the
mechanical steps.
