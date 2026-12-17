---
scope: "@joinery/portfolio"
commit: "12502eff"
---

# 🔎 Portfolio, the owner's personal site

## Context

Read from the snapshot at `12502eff`: the README, `nuxt.config.ts`, `content.config.ts`,
`package.json`, `.env.example`, `e2e/server.ts` and `e2e/copy.ts`, every non-spec file under
`app/` (pages, layout, error page, components, composables, utils, plugins, types, `app.config.ts`
and `siteReveal.js`), `app/assets/main.css`, and the sibling files in `apps/developer-portal` that
the duplication findings compare against. Specs were judged only by their file names. ADRs were
skipped on the owner's budget. The `apps/portfolio/coverage/` folder in the snapshot is not tracked
at `12502eff` (`git ls-tree` finds none) and was ignored. "Confirmed" means a `diff`, a count or a grep over the
snapshot; "Likely" means reasoned without running. Line numbers are as of the commit. Already tracked
and not repeated: #667 (theme toggle), #671 (arbitrary values), #668 (project state in READMEs).
Score: 7/10 — clean, well-typed and tested, but it carries three copies of code that live in the developer portal and a few places where copy and code are tied together by an English phrase.

## Bugs

| ID | Where | What goes wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| B1 | `app/pages/about.vue:43`, `STORY_LINKS`, with `app/components/TermList.vue` | **Confirmed.** A link is attached to a bold phrase by the phrase's English text: the keys `"Nx boundaries"`, `"decision records (ADRs)"`, `"reports its own usage"`, `"workflow templates"` and `"Huella Legal"` must match a `**…**` span in `i18n/locales/en.json` (lines 194-206) exactly. They match today. Reword any phrase in the copy, or add a second locale, and the link is dropped with no error and nothing in the build flags it (`about.spec.ts` was not read). | Key the links by a stable id in the copy (for example `{link:nx}` placeholders, or a `links` object next to each item in the JSON) so the copy owns its phrase. | wont-fix — `about.spec.ts` already fails when a linked phrase leaves the copy, and `en` is the only locale |
| B2 | `app/plugins/pageTransition.client.ts:13`, `pageshow` listener | **Likely.** `event.persisted` is true only when the browser restored the page from the back-forward cache. Reloading on it turns every back or forward navigation into a full reload in every browser that has a bfcache, not just the Safari case the comment describes. That throws away the instant back navigation and the scroll position. | Scope the reload to the Safari bug (feature or UA check), or remove the cause by not leaving a view transition running across a page hide. | fixed #681 |
| B3 | `app/pages/work/[app].vue:66`, `setResponseStatus(404)` | **Likely.** `nuxt.config.ts` prerenders only the case-study slugs and the site is hosted statically, so an unknown `/work/<x>/` is answered by `404.html` and this branch never runs in production. It runs in dev and returns the in-page "missing" block, with the status set only on the server. Navigating to it client-side shows the block with a 200. The page also repeats the 404 screen that `app/error.vue` already owns. | Throw `createError({ status: 404, fatal: true })` and let `error.vue` render it, as `apps/alba-tomico` does for an unknown genre; delete the in-page block and its `workApp.missing` copy. | fixed #681 |

## Duplication

| ID | Copies | Consolidate into | Status |
| --- | --- | --- | --- |
| D1 | **Confirmed.** `app/assets/siteReveal.js` and `apps/developer-portal/app/assets/siteReveal.js` are byte-identical after line 1; line 1 of each says "a copy lives in" the other and that the two must agree. | One file in a shared package (for example `@joinery/nuxt`) that both `nuxt.config.ts` files inline. | open — needs a home in `packages/`, the owner's call |
| D2 | **Confirmed.** The view-transition CSS: `app/assets/main.css` (`@view-transition { navigation: auto }`, `::view-transition-group(*)`, the `mode` `old/new(root)` rules and the `page-reveal` keyframes) is the same as `apps/developer-portal/layers/design/app/assets/main.css:133-170`. | A shared stylesheet that ships with `siteReveal.js` (D1), imported by both apps. | open — ships with D1 |
| D3 | **Confirmed.** The design tokens: 67 of the 69 `--color-paper-*`, `--color-terracotta-*`, `--ui-*`, `--radius-*`, `--tone-*` and `--ease-settle` lines in `app/assets/main.css` also appear verbatim in `apps/developer-portal/layers/design/app/assets/main.css`. Only `--ease-settle` and `--ui-container` differ. The same file repeats `button:not(:disabled) { cursor: pointer }` (line 63), the `:focus-visible` base rule, the `.dark` ramp, `mark`, `::selection` and the scrollbar rule. A palette edit has to be made twice. | One identity stylesheet (tokens, roles, the base rules) in a package that both apps import; the app keeps only its own utilities. Respects "one design system per app" because each app still has one set. | open — needs a shared identity stylesheet, the owner's call |
| D4 | **Confirmed.** The static server: `e2e/server.ts` and `apps/developer-portal/e2e/server.ts` are the same `serve-handler` setup (public dir, `cleanUrls`, `directoryListing: false`, `recordServerConsole()`); the portal adds a `/portal/` base redirect and `trailingSlash: false`. `serve-handler` and `@types/serve-handler` are declared in both `package.json` files. | A `createStaticServer({ base, trailingSlash })` helper in `@joinery/configs/playwright/setup`. | open — needs a new helper in `@joinery/configs`, the owner's call |
| D5 | Lenis on GSAP's ticker and a `gsap.matchMedia` wrapper, in `app/plugins/smoothScroll.client.ts:22` and `app/composables/useMotion.ts:32`, against `apps/alba-tomico/app/plugins/lenis.client.ts:19` and `layers/gallery/app/composables/useScrollMotion.ts:22`. The `ticker.add(raf × 1000)`, `lagSmoothing(0)` and `scroll → ScrollTrigger.update` wiring is the same. | A shared plugin and composable (for example in `@joinery/nuxt`). | wont-fix — #683 removed alba-tomico's motion, so this is the only copy |
| D6 | Links written in several files. LinkedIn and GitHub URLs: `app/pages/about.vue:38-39` and `nuxt.config.ts:108` (`schemaOrg.sameAs`). The origin: `nuxt.config.ts:9` (`SITE_URL = "https://xifre.dev"`) and `app/app.config.ts:2` (`portalUrl: "https://xifre.dev/portal"`). `portalUrl("/wiki/docs/concepts/agent-setup")` in `app/components/RuleSheet.vue:56` and `app/pages/method.vue:53`. `portalUrl("/")` in four files (`layouts/default.vue`, `PortalLink.vue`, `error.vue`, `pages/about.vue`). The `0{{ index + 1 }}` step number in `RuleSheet`, `RuleIndex` and `agentic-workflows.vue`. The ` ↗` glyph typed into five templates. | One `constants` or `links` module (`SOCIAL`, `PORTAL_PATHS`, derived `portalUrl` base); the arrow and the step number go into the copy or a small component. | fixed #681 |

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | `app/composables/useSiteData.ts:17`, `useSiteData` | **Confirmed by reading.** Each cut calls `$fetch(dataUrl)` for the whole `/embed/data.json` under its own key. `method.vue` calls five cuts and `RuleSheet` four, so one prerendered page fetches the same payload up to five times. The README calls the split deliberate to keep each page's payload small, but a shared in-flight fetch would keep the payload size and drop the repeat requests. | Fetch once per build through one cached promise (a `useAsyncData("site-data")` or a Nitro `defineCachedFunction`), then `pick` on top. | wont-fix — the repeat fetches happen only at prerender, against one static file; a cache that outlives the render would serve a stale payload in the browser |
| Q2 | `nuxt.config.ts:28`, `isCaseStudy` | A hand-rolled front-matter reader (a regex plus the `yaml` package, added to `dependencies` for this alone) decides which `work/*.md` files to prerender. `@nuxt/content` already parses the same files, and the `content.config.ts` schema already types `caseStudy`. | Read the collection through Nuxt Content (or `gray-matter`), or let `crawlLinks` follow the links from `/work/`, and drop the regex. | open |
| Q3 | `app/error.vue:30` | `error.vue` renders two near-identical sections (404 and server) that differ in copy and the buttons. | Fold them into one section driven by the status, with the buttons from a small map. | open |
| Q4 | `app/components/DecisionsPreview.vue:7`, `ChecksPreview.vue:9,12`, `PipelinePreview.vue:7`, `WorkflowProjectMap.vue:34`, `layouts/default.vue:5,64` | Eight uses of `text-xs` and `text-sm`, which are Tailwind's default scale. `main.css` says the site's scale is the five steps plus `base` and `meta` (decision 0045), but never clears the default sizes, so these slip past the tokens. | Use `text-meta` (or add a token), and clear `--text-*` as `apps/alba-tomico` does so the default sizes stop compiling. | fixed #681 |
| Q5 | `app/components/RuleSheet.vue:50` (`DECISION = "0028-…"`) and `app/pages/method.vue:56` (`DECISIONS`) | Four decision ids and the example id are literals in app code. If an id is renamed in the portal, `RuleSheet`'s `example` is `undefined` and the preview silently draws nothing; no build step catches it. | Check the ids against the payload at build and fail the prerender when one is missing, as `useSiteData` already does for a failed fetch. | open |
| Q6 | `app/components/RuleIndex.vue:2` | The sidebar's `aria-label` is `$t('method.head')`, the page's SEO title string, reused as a label. A title edit changes an accessible name. | Add a dedicated key such as `method.indexLabel`. | fixed #681 |
| Q7 | `app/composables/useSiteData.ts:30`, `useBenchmarks` | It re-implements `portalUrl` by hand (`` `${portal}${item.screenshot}` ``) because `useAppConfig()` is unavailable after an `await`. `portalUrl` in `app/utils/portal.ts` has the same hidden need for a Nuxt context, so it breaks the same way if called after an `await` in a page. | Make `portalUrl` take the base as an argument (or build the URL in the component), so no caller depends on call order. | open |
| Q8 | Untested: `app/composables/useMotion.ts`, `app/components/HeroStatement.vue`, `app/plugins/smoothScroll.client.ts`, `BenchmarksPreview.vue`, `DecisionsPreview.vue`, `ChecksPreview.vue`, `PipelinePreview.vue`, `WorkflowPreview.vue`, `PortalLink.vue`, `app/composables/useWork.ts`. | The motion hook and the Lenis plugin carry the cleanup logic (revert on query change, destroy on reduced motion); nothing pins it. | Add a spec for `useMotion`'s revert and for `smoothScroll`'s reduced-motion switch. | open |

## Order

Take the three duplications that need the developer portal together, since they share one move into a
package: D1, then D2, then D3, with D4 and D5 beside them. They remove the "the two must agree"
comments and make the next palette change a one-file edit. B1 and B3 are small and independent: do B3
with Q3, and B1 whenever the copy next changes. Q1 shortens the build and needs no other change.
B2 deserves a quick check in Safari before the fix. D6, Q4, Q5 and Q6 are tidy-ups to batch.
