---
scope: "@joinery/testimonios"
commit: "12502eff"
---

# 🔎 @joinery/testimonios

## Context

Light pass over a just-scaffolded site. Read from the `12502eff` snapshot: `README.md`, `package.json`, `nuxt.config.ts`, `.env.example`, `app/` (`app.vue`, `error.vue`, both pages), `i18n/locales/es.json`, `mocks/server.ts`, `mocks/content.json`, `e2e/`, `playwright.config.ts`. Not read: specs, the ADRs, `@joinery/nuxt` and `@joinery/content` internals, and `designs/` (raw HTML mock-ups, treated like `/lab`: design-only, not reviewed) beyond sizes and the README. Open tickets #680 and #675 were not re-reported. **Confirmed** means checked by grep or by reading the file. The app is a shell: one home heading, a catch-all that always answers 404 (Q1), and an error page, all copy through `t()`, env checked at build. Score: 8/10 provisional — the app is new, so the score reflects the scaffold only and will say little until it has pages.

## Duplication

| ID | Copies | Consolidate into | Status |
| --- | --- | --- | --- |
| D1 | `apps/testimonios/nuxt.config.ts:1-2` (the `vue-router/unplugin` import) and `:15-16` (`devServer.host`), plus the same in `apps/alba-tomico`, `apps/marina-roustan`, `apps/developer-portal`, `apps/huella-legal`, `apps/portfolio` `nuxt.config.ts`; `vue-router` as an app devDependency in all six `package.json` | A `@joinery/configs` or `@joinery/nuxt` Nuxt base layer that holds both workarounds once. Both are comments about bugs in Nuxt or the i18n module, so they also read as papering over a cause: re-check whether the pinned `nuxt`/`@nuxtjs/i18n` still need them. | open |
| D2 | `apps/testimonios/mocks/content.json` and `apps/testimonios/e2e/fakes.ts`: two fixture sources for the same fake WordPress, one hand-written and one `faker`-generated; the README names both. `faker` makes e2e content differ per run. | One seeded fixture module used by both preloads. | open |

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | `app/pages/[...slug].vue:1-8` | **Confirmed.** The catch-all throws 404 for every path and renders `<div />`; Nuxt already serves its error page for unmatched routes, so it does nothing a missing route would not. | Delete it when the first content route lands. | open |
| Q2 | `app/error.vue:3-9` | **Confirmed.** `<main data-error=...>` hand-rolled markup and a bare `NuxtLink`, where the repo's Nuxt sites theme through Nuxt UI or the shared baseline. No design system exists yet, so there is nothing to compare against. | Decide the UI layer before the first real page (the `designs/` directions are not code). | open |
| Q3 | `designs/img/` | 358 JPEGs (4.6 MB) of named real people's portraits, plus quotes and contact details, copied from the live site into the repo; filenames carry names and titles. Rights and privacy of republishing them were not checked here. | Confirm the right to keep them; move images out of git history if they are not needed for the build. | open |
| Q4 | `README.md:23-27` | The Baseline paragraph wraps unevenly (the `serverErrors` line runs past the others), and a "Design mock-ups" section of 20 lines describes work-in-progress inputs rather than the app. | Re-wrap; keep mock-up detail in the issue. | open |
| Q5 | `mocks/server.ts:14` | `onUnhandledFrame: "bypass"` plus one `http.all` for the live domain: any other host reaches the network in dev. The sibling apps (`alba-tomico`, `huella-legal`, `wp-editor`) error on unhandled frames for their hosts. | Match the siblings, or error on anything not fake. | open |

## Order

All of it is small. D1 is the only one worth a ticket now, since it will be copied again with every new app. Everything else waits for the first real route: Q1 and Q2 resolve themselves then, and Q3 deserves an answer before the portraits are used in the build.
