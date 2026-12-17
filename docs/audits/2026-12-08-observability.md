---
scope: "@joinery/observability"
commit: "12502eff"
---

# 🔎 Observability: the Faro and OpenTelemetry wrappers

## Context

Read every file under `packages/observability` (README, CLAUDE.md, manifest, configs, `src/index.ts`,
`src/node.ts`, both specs), plus its one consumer, `apps/huella-legal/server/plugins/observability.ts`.
Nothing was left unread. **Confirmed** means checked against the lockfile or traced through the code;
**Likely** means reasoned, not reproduced. The README's "No app uploads source maps yet" line and its
Known gaps table are #668's class and are not repeated here. The package is two thin, well-specified
wrappers; the one real issue is a dependency declaration.
Score: 9/10 — two clean wrappers with one dependency declared the wrong way.

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | `packages/observability/package.json:33` `@opentelemetry/api`; `README.md:35-36,41-42` | **Likely.** The README tells callers to install `@opentelemetry/api` themselves and call `trace.getTracer()`, but the package lists the API as a regular dependency. If an app resolves a newer minor than the one the SDK registered with, the API's compatibility check returns a no-op tracer, and the app's own spans silently go nowhere. The lockfile holds only 1.10.0 today, so nothing breaks yet | Make `@opentelemetry/api` a peer dependency, as OpenTelemetry requires of libraries, so the app and the SDK share one copy | fixed #681 |

## Order

Q1 is the only finding. Fix it before a second app adopts the package or the API version moves.
