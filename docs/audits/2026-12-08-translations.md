---
scope: "@joinery/translations"
commit: "12502eff"
---

# 🔎 Translations: the TMS server and its image

## Context

A static read of `infrastructure/translations`: every file under `server/src/` (specs included,
since they are short), `docker/`, `projects/example/`, the README, CLAUDE.md and `package.json`,
plus the consumer `packages/i18n/src/core/adapters/providers/InternalProvider.ts` and `.nvmrc`.
Nothing was left unread. **Confirmed** means checked by reading or by grep. Nothing was run. Line
numbers are as of `commit`.

The server is small and correct. The path guard holds (`[\w-]+`, ASCII only), errors split 400, 404
and 500 as documented, and the specs pin each of those. No app uses the `internal` vendor today.

Score: 8/10 — correct and tested, with drift between the image and the toolchain the code is tested on.

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | `docker/Dockerfile:1` `NODE_IMAGE` | **Confirmed.** The deployable image runs `node:22.22.3`, while `.nvmrc` (CI and dev) is `26`. The specs never run on the Node the image ships, and the two versions drift independently | Derive the image tag from `.nvmrc` (a build arg CI passes), or pin both to one major | fixed #681 |
| Q2 | `docker/Dockerfile:8-10` | `COPY . .` sends the whole repo into the `deps` stage. Any change anywhere in the monorepo (an app, `data/telemetry`) invalidates the layer and reinstalls. `server/` is copied whole, so the `*.spec.ts` files ship in the image too | Copy only the lockfile, the workspace file and this package's manifest before `pnpm deploy`, and exclude `**/*.spec.ts` | open — #681 keeps specs out of the image; the deps stage still copies the whole repo |
| Q3 | `server/src/utils/assertSegment.ts:3-6` | The file is `assertSegment`, but it exports `isSegmentSafe`, a boolean predicate that never asserts. `controllers/translations.ts:4` imports it under the misleading name | Rename the file and the import to `isSegmentSafe` | fixed #681 |
| Q4 | `server/src/configs/constants.ts:5` `PORT` | Reads `process.env` at module scope, and `PORT=""` gives `0`, a random port, with no error | Read it in `index.ts`, and reject anything that isn't a positive integer | fixed #681 |

## Order

Q1 first: it is the only one that could ship a server that behaves differently from the tested one.
Q2 next, since it is the same file. Q3 and Q4 are one-line tidy-ups.
