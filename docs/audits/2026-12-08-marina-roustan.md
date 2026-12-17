---
scope: "@joinery/marina-roustan"
commit: "12502eff"
---

# 🔎 Marina Roustan: static audit of the Nuxt 4 rebuild

## Context

A static read of the snapshot at `commit`, on a tight budget. Read: the app README, `CLAUDE.md`,
the root `CLAUDE.md`, ADR `0038-marina-roustan-discovery`, `nuxt.config.ts`, `content.config.ts`,
`deploy-ignore.sh`, the deploy workflow, every `app/` component, page, composable and util, the
`contact` and `forms` layers, `server/routes/feed.xml.get.ts`, `shared/utils/toInstant.ts`, the
design layer's `app.config.ts` and `main.css`, `public/_redirects`, the e2e config, and the
`es.json`/`fr.json` key lists. Not read: any spec body (only their file names), the content
Markdown and YAML beyond greps, `docs/concepts/*`, the other ADRs, the `@joinery/forms` and
`@joinery/nuxt` sources beyond one grep of `sendMail`, and `public/media`.

**Confirmed** means reproduced with a `node -e` snippet (B1), checked by grep or diff (D1, D2, Q3,
Q4), or traced through the source. **Likely** means reasoned and not run. Locale parity checked by
script: `es.json` and `fr.json` hold the same 110 keys. A global `button:not(:disabled) { cursor:
pointer }` in `main.css` covers the native `<button>`s, so no cursor finding.

Score: 7/10 — a clean, well-documented app with one reproducible date bug and a handful of hand-rolled or duplicated pieces.

## Bugs

| ID | Where | What goes wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| B1 | [toInstant.ts:6-15](../../apps/marina-roustan/shared/utils/toInstant.ts#L6-L15) `toInstant` | **Confirmed.** The Madrid offset is looked up at the wall time read as UTC, not at the real instant. `2020-03-29T01:30:00` (01:30 CET, `00:30Z`) comes out as `2020-03-28T23:30Z`; `2020-10-25T01:30:00` (CEST) comes out an hour late. The spring-forward gap time `02:30` is silently accepted. The feed's `pubDate` and `BlogPosting.datePublished` are an hour off for posts stamped in the hour before a clock change | Use a maintained zoned-time parser (`Temporal.PlainDateTime.from(date).toZonedDateTime("Europe/Madrid")`, or `date-fns-tz` `fromZonedTime`) instead of the hand-rolled offset parse, and keep the spec pinned on both transitions | fixed #681 |
| B2 | [index.vue:36](../../apps/marina-roustan/app/pages/index.vue#L36), [about.vue:24-26](../../apps/marina-roustan/app/pages/about.vue#L24-L26), [therapies.vue:19-21](../../apps/marina-roustan/app/pages/therapies.vue#L19-L21) | **Likely.** A missing `<locale>/home.yml`, `about.yml` or `therapies.yml` makes the page render an empty `<div v-if>` with status 200, and the prerender writes it as a good page. The legal pages, the posts listing and `[...slug].vue` throw a 404 for the same condition. A French file dropped from the deploy would ship a blank `/fr/` | Throw `createError({ status: 404, fatal: import.meta.client })` when the entry is null, as `useLegalPage` does, so the build fails or the page 404s | fixed #681 |
| B3 | [nuxt.config.ts:3,28](../../apps/marina-roustan/nuxt.config.ts#L3), [default.vue:31-34](../../apps/marina-roustan/app/layouts/default.vue#L31-L34) | **Likely.** `i18n.baseUrl` is the literal `SITE_URL`, so `useLocaleHead()` already returns absolute `hreflang` hrefs on the production origin. The layout's `new URL(href, url)` then leaves them alone (an absolute href ignores its base), and its comment, "the module's are relative", no longer holds. On a preview or e2e build with `NUXT_PUBLIC_SITE_URL` set, the canonical follows the override and the alternates still point at production. The README row says that variable "overrides the public origin" | Set `baseUrl` from the same runtime value as `site.url` (or drop `baseUrl` and keep the layout's rewrite), and delete whichever half stops being needed | fixed #681 |

## Duplication

| ID | Copies | Consolidate into | Status |
| --- | --- | --- | --- |
| D1 | **Confirmed by diff.** `FormSuccessPanel` exists in [marina-roustan/layers/forms](../../apps/marina-roustan/layers/forms/app/components/FormSuccessPanel.vue) and [huella-legal/layers/forms](../../apps/huella-legal/layers/forms/app/components/FormSuccessPanel.vue): same icon-badge, focus-on-mount heading and slot, differing only in classes and an optional `action`. `FormReplyNotice` already lives in `@joinery/forms`, so the success panel is the odd one out | `packages/forms/app/components/FormSuccessPanel.vue`, themed through Nuxt UI roles, with `action` optional; both apps' layers drop their copies | open — same as monorepo D4 |
| D2 | **Confirmed.** The post-summary shape is declared three times: [utils/postSummary.ts:13](../../apps/marina-roustan/app/utils/postSummary.ts#L13) `PostSummary` (used by [Entries.vue:10](../../apps/marina-roustan/app/components/posts/Entries.vue#L10)), a local `PostSummary` in [Entry.vue:27-34](../../apps/marina-roustan/app/components/posts/Entry.vue#L27-L34) and `PostRow` in [Latest.vue:29-34](../../apps/marina-roustan/app/components/posts/Latest.vue#L29-L34) | Import `PostSummary` from `~/utils/postSummary` in all three | fixed #681 |
| D3 | **Confirmed.** `post.lang ?? 'es'` is repeated in [Body.vue:2,21](../../apps/marina-roustan/app/components/posts/Body.vue#L2), [Entry.vue:4,11](../../apps/marina-roustan/app/components/posts/Entry.vue#L4), [Latest.vue:11](../../apps/marina-roustan/app/components/posts/Latest.vue#L11), while [LanguageFlag.vue:21](../../apps/marina-roustan/app/components/posts/LanguageFlag.vue#L21) re-normalises it again (`lang === "en" ? "en" : "es"`) | Give the `posts` collection `lang` a default of `"es"` in the schema in `content.config.ts`, and drop every fallback | fixed #681 |
| D4 | The practice's email is typed in [app.config.ts:24](../../apps/marina-roustan/app/app.config.ts#L24) and again in [layers/contact/nuxt.config.ts:4](../../apps/marina-roustan/layers/contact/nuxt.config.ts#L4) `mail.to`. The og image path `/media/2022/04/marina-roustan-psicologa-barcelona.png` is in [default.vue:40](../../apps/marina-roustan/app/layouts/default.vue#L40) and [nuxt.config.ts:99](../../apps/marina-roustan/nuxt.config.ts#L99). The site name and description are in `site.*` locale keys, `nuxt.config.ts` (`titleTemplate`, `llms`, `schemaOrg.identity`) and [feed.xml.get.ts:10-15](../../apps/marina-roustan/server/routes/feed.xml.get.ts#L10-L15) | One constant module imported by `nuxt.config.ts`, the layout and the server route; `mail.to` reads the same email | fixed #681 — site name, email and portrait; the descriptions differ on purpose and stay put |
| D5 | **Confirmed.** The outlined pill link is hand-written twice: [BaseCta.vue:29](../../apps/marina-roustan/app/components/base/Cta.vue#L29) `outline` and the CV download `<a>` in [Cv.vue:35-43](../../apps/marina-roustan/app/components/about/Cv.vue#L35-L43). The header defines `LINK` ([SiteHeader.vue:94](../../apps/marina-roustan/app/components/shell/SiteHeader.vue#L94)) and the footer defines another `LINK` ([SiteFooter.vue:82](../../apps/marina-roustan/app/components/shell/SiteFooter.vue#L82)) with nearly the same classes | `Cv.vue` uses `BaseCta variant="outline" external`; one shared link class set, or a `ULink` theme in `app.config.ts` | fixed #681 — the CV link; the header and footer links have different underlines |

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | [nuxt.config.ts:35,95-134](../../apps/marina-roustan/nuxt.config.ts#L95-L134), [feed.xml.get.ts:10-15](../../apps/marina-roustan/server/routes/feed.xml.get.ts#L10-L15), [contact.post.ts:16-20](../../apps/marina-roustan/layers/contact/server/api/contact.post.ts#L16-L20) | Spanish copy outside the locale files: the `llms` section titles and descriptions, `schemaOrg.identity.description`, the feed title/description/copyright, and the notification email's subject and body. The README says every string a component shows is in `es.json`, and the owner's rule is locale JSON by default. The `llms` hrefs also restate paths that `definePageMeta` and `_redirects` already own | Read these from `es.json` (`import` the file, or `useI18n` with a fixed locale on the server) and derive the section links from one route table | open |
| Q2 | [Cta.vue:6-31](../../apps/marina-roustan/app/components/base/Cta.vue#L6-L31), [SiteHeader.vue:31,40](../../apps/marina-roustan/app/components/shell/SiteHeader.vue#L31), [Prose.vue:16-72](../../apps/marina-roustan/app/components/page/Prose.vue#L16-L72) | Nuxt UI first is not followed in three places. `BaseCta` is a hand-rolled button on raw Tailwind while `UButton` is themed in `app.config.ts` and used elsewhere; the menu toggles are raw `<button>` with class strings; `Prose.vue` is 55 lines of `:deep()` CSS fighting Nuxt UI's prose components instead of an `ui.prose` theme in `app.config.ts`. Arbitrary values (`py-[0.7rem]`, `min-[56.25rem]`, `rounded-[12px]`) are the class tracked in #671 | `BaseCta` becomes `UButton` variants in `app.config.ts`; toggles become `UButton variant="ghost"`; prose styling moves to the `prose` theme | open |
| Q3 | [main.css:70-78](../../apps/marina-roustan/layers/design/app/assets/main.css#L70-L78) | **Confirmed by grep.** `--text-h2`, `--text-h2-sm`, `--text-h3-lg`, `--text-h3` and `--text-body` (with their line-heights) are used by no component or layer file. `--text-h1` and `--text-card` have one use each. The block is labelled "the live site's steps" and sits beside the lab's steps, which are the ones in use | Delete the unused steps; keep one scale | fixed #681 |
| Q4 | [deploy-ignore.sh:2-3,10](../../apps/marina-roustan/deploy-ignore.sh#L2-L3) | **Confirmed.** The usage line says `netlify-ignore.sh`, and the `CONTEXT=preview` branch is a Netlify variable. The app deploys to Cloudflare Pages and the workflow sets `CONTEXT` by hand. The comment misleads the next reader | Rename the usage line and say what sets `CONTEXT` | fixed #681 |
| Q5 | `.bench-shots.mjs`, [eslint.config.ts:14](../../apps/marina-roustan/eslint.config.ts#L14) | An unformatted scratch script for screenshotting other sites sits in the app, and the lint config ignores it so it never has to meet the repo's style. Nothing references it | Delete it, or move it to the benchmark skill's tooling | fixed #681 |
| Q6 | [Concerns.vue:29-31](../../apps/marina-roustan/app/components/therapy/Concerns.vue#L29-L31), [_redirects:4-5](../../apps/marina-roustan/public/_redirects#L4-L5) | **Likely.** The `#tema-cancer` target of the `/libro-cancer` redirect exists only because the Spanish title is `Cáncer` and `slugify` yields `cancer`. Retitling that concern breaks an old inbound URL with no failing check, and French anchors differ | Put an explicit `anchor` in `therapies.yml` and the collection schema | open |
| Q7 | [Listing.vue:51-52](../../apps/marina-roustan/app/components/posts/Listing.vue#L51-L52) | `total` and `posts` are destructured from `data.value` once, so they stop following the reactive key if the component is ever reused across pages. It works today only because Nuxt keys the page by route path | `computed(() => data.value?.posts ?? [])` | fixed #681 |
| Q8 | [SiteFooter.vue:86](../../apps/marina-roustan/app/components/shell/SiteFooter.vue#L86), [[...slug].vue:58](../../apps/marina-roustan/app/pages/[...slug].vue#L58) | `new Date().getFullYear()` is baked at prerender, so the copyright year stays old until the next content push after 1 January. `if (post.value)` after the 404 throw is always true | Pass the year at build through a constant, or accept it; drop the dead guard | fixed #681 — the dead `if` is gone; the prerendered year is accepted, since every content push rebuilds |
| Q9 | [main.css:31,33,90](../../apps/marina-roustan/layers/design/app/assets/main.css#L31), [README.md](../../apps/marina-roustan/README.md) | Comments point at "the lab" and "the approved lab", a design page the repo does not treat as code. The README has project state: the e2e preload "only records server console output for now", and "until go-live" on the rate limit. Both are the class tracked in #668 | Cut the lab references; move the go-live item to an issue (#668) | fixed #681 |

## Order

1. **B1.** The only reproducible wrong output, and the fix removes hand-rolled date code.
2. **B2 and B3.** Both can ship a wrong page or wrong URLs without a failing check.
3. **D1.** Moves a shared component into `@joinery/forms`, which huella-legal needs too.
4. **Q1, Q2 and D4.** Locale and Nuxt UI rules, with the constants module under D4.
5. The rest, in any order. Q3, Q4 and Q5 are deletions.
