---
scope: "@joinery/huella-legal"
commit: "12502eff"
---

# 🔎 Huella Legal

## Context

Read in two halves by two passes, merged here; IDs from the second half follow the first's. Both passes were cut short by budget, and each half's paragraph says what it did not read.

**First half.** `apps/huella-legal/layers/articles/`, `layers/archive/`, `layers/legacy/` and `layers/search/`.
I read every non-spec source file in these four layers (`.ts`, `.vue`, `prose.css`, the layer
`nuxt.config.ts`/`app.config.ts` files and both layer READMEs), plus ADRs 0027, 0028, 0033 and
parts of 0034/0036. I followed calls into `modules/rendering.ts`, `layers/reading/app/composables/useArticle.ts`,
`packages/content`'s `WordpressProvider.ts` and Nitro's Netlify preset in `node_modules`.
**Not read** (the coordinator cut the budget): most specs (only `articleIndex`, `related.get`,
`legacy`, `Fingerprint` and `listingScroll.client` were read in full; the rest were judged by their
titles), every `*.stories.ts`, and the e2e suite apart from a grep of `e2e/legacy.spec.ts`.
**Confirmed** means I traced the code path end to end, grepped the tree, or reproduced the behaviour
with a `node -e` snippet (B3, D6). **Likely** means I reasoned it from the code without reproducing it.
Score: 7/10 — solid, well-tested code, but the old WordPress search redirect never runs in
production, citations get Spanish names wrong and body images are cropped.

**Second half.** Half 2 of `@joinery/huella-legal`: `app/`, `layers/{design,reading,interest,publish,newsletter,comments,contact,tracking,forms}`, `server/`, `modules/`, root configs, `.storybook/`, `mocks/server.ts`, the e2e helpers (`server.ts`, `forms.ts`, `vendors.ts`, `copy.ts`) and the README/CLAUDE.md. Every non-spec source file there was read. The read was cut short by budget, so these were **not** read: most unit specs (only sampled), the e2e `*.spec.ts` files, the rest of `e2e/fakes.ts`, `mocks/content.json`, all of `i18n/locales/es-ES.json` beyond the `app`, `error`, `commentsSection` and `interestCalculator` keys, and the `eslint.i18nKeys` rule. **Confirmed** means the code path was traced end to end, checked with grep, run as a `node -e` snippet, or checked against the installed `@nuxt/ui` 4.13 / `unhead` 3.5 source. **Likely** means reasoned from the code but not reproduced. Line numbers are as of `12502eff`.

Score: 7/10 — sound layer architecture with a handful of user-visible bugs at the WordPress and hosting edges.

## Bugs

| ID | Where | What goes wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| B1 | `layers/legacy/server/middleware/legacy.ts:12` `/?s=` branch | **Confirmed** (trace). `/` is prerendered on every Netlify build (`layers/archive/nuxt.config.ts:16`, `modules/rendering.ts`), and Nitro's Netlify preset sets `preferStatic: true`. So `/?s=prisión` gets the static home page and never reaches the middleware. The ADR 0028 search redirect is dead in production. e2e builds don't prerender, so `e2e/legacy.spec.ts` still passes | Add a Netlify `_redirects` query rule (`/ s=:s /buscar/?query=:s 301`) emitted at build, and keep the middleware for non-Netlify hosts. Note in 0028 that the key is `query`, not `q` | fixed #681 |
| B2 | `layers/articles/server/api/articles/[slug]/related.get.ts:18-29` | **Confirmed** (trace). The route fetches 4 posts from WordPress, then drops the article itself and any hidden ones. When both are among the 4, readers get 2 related posts while more exist. It also makes one embedded WordPress list call per article during prerender (`useArticle.ts:4` isn't `server: false`), about 105 extra upstream reads a build, even though the cached index already holds every summary | Filter `getArticleIndex(event)` by `category.id`, excluding the slug, and take the first 3. No WordPress call, and the count is always right | fixed #681 |
| B3 | `layers/articles/server/mappers/citation.ts:36` `invertName` | **Confirmed** (`node -e`). `"Ana María García López"` → `"María García López, A."`; `"Redacción"` → `", R."`; `"Huella Legal"` → `"Legal, H."`. Every compound given name, which is common in Spanish, produces a wrong APA and journal citation | Treat the last two tokens as surnames (the Spanish convention) and initial each given name. Leave a single-token name uninverted | fixed #681 |
| B4 | `layers/articles/app/assets/prose.css:167-173` `.hl-prose figure img` | **Likely.** Gutenberg wraps every body image in a `figure`, so each one is forced to `aspect-ratio: 3/2; object-fit: cover`. Portrait scans of rulings, charts and infographics lose their top and bottom | Drop the forced ratio and crop. Keep `width: 100%; height: auto` | fixed #681 |
| B5 | `layers/articles/server/api/__sitemap__/urls.get.ts:31-33` | **Likely.** The sitemap lists `/areas/<slug>/` for every WordPress category. `listTerms` doesn't pass `hide_empty`, so empty categories, and categories whose posts are all hidden, ship as empty indexed pages that `/areas/` itself never links | Build the area URLs from `toSubjects(articles)`, which counts only categories with listed posts | fixed #681 |
| B6 | `i18n/locales/es-ES.json:87` `app.description`, `app/layouts/default.vue:40-42` `useSeoMeta` | **Confirmed.** Any page without its own description sends `<meta name="description" content="Un blog jurídico, rediseñado">` to search engines. That covers `/suscripcion-confirmada/` (`newsletter-confirmed.vue:12` sets only a title), the error page, and any WordPress page with no Yoast description (`usePage.ts:9` passes `undefined`). The phrase describes the project, not the journal | Reword `app.description` to the journal's own line, which already exists as `about.description` and as the `llms.description` in `nuxt.config.ts:111` | fixed #681 |
| B7 | `app/utils/initials.ts:1-7` `initials`, `layers/comments/app/components/CommentItem.vue:3,50` | **Confirmed** with `node -e` and `Avatar.vue:32,84`. A commenter who types `juan pérez` or `maria` gets `""` as initials, so `UAvatar` renders an empty circle (`&nbsp;`). Readers often type their names in lower case. The spec says the empty string leaves "the avatar its own fallback", but with no `alt` and no `icon` that fallback is blank | Fall back to the first letter of the first word, upper-cased, when no word starts with a capital, or pass `icon="i-lucide-user"` | fixed #681 |
| B8 | `app/components/shell/SiteFooter.vue:85` `year` | **Likely.** `new Date().getFullYear()` is baked in at prerender time (the build runs weekly) or ISR time (cached for a day), then recomputed when the lazy footer hydrates. Say the last build ran on 29 Dec: from 1 Jan every footer hydration mismatches. Vue's production build logs "Hydration completed but contains mismatches", and the e2e suite fails on any console output | Take the year from SSR state (`useState("year", …)`) or from the build | fixed #681 |
| B9 | `nuxt.config.ts:85` `rendering.cache["/**"]` | **Likely.** The CDN caches every response under `/**` for a day, including a `404`. Only 5xx gets `no-store` (`joinery.serverErrors`). If a slug is requested before the post goes live (an editor checking the URL, a scheduled post), the CDN serves that 404 for up to 24 h after publishing. ADR 0033 counts on such a slug rendering on first hit. Verify with `curl -I` on a preview | Send `no-store` on 404 as well, next to the 5xx rule, or keep `/:slug/` misses out of `isr` | fixed #681 |
| B10 | `nuxt.config.ts:198` `public.observability.app.environment: "development"` | **Likely.** This is a per-environment value with a default, which the root `CLAUDE.md` forbids. A deploy that sets `NUXT_PUBLIC_OBSERVABILITY_URL` but forgets `_APP_ENVIRONMENT` labels production browser and server telemetry (`server/plugins/observability.ts:61`) as `development` | Derive it from `NUXT_SITE_ENV`, which every deploy already sets, or leave it empty and require it beside the URL | fixed #681 |

## Duplication

| ID | Copies | Consolidate into | Status |
| --- | --- | --- | --- |
| D1 | The cached-function boilerplate (`const { cache } = useRuntimeConfig().articles`, `group: "articles"`, `...cache`, a constant `getKey`): `services/articleIndex.ts:9,36-41`, `services/categories.ts:7,18-23`, `services/commentCounts.ts:5,15-20`, `services/searchMatches.ts:4,8-14` | One `defineArticlesCache(name, fn, getKey?)` in `layers/articles/server/services/` | fixed #681 |
| D2 | `notFound` and the valibot `page` pipe: `api/articles/index.get.ts:16,25-26` and `api/search.get.ts:13,16-17` | One shared schema and helper beside the routes | fixed #681 |
| D3 | Reading the post by its route slug, `getRouterParam(…, { decode: true }) ?? ""` + `getEntry("posts", …)`: `api/articles/[slug].get.ts:12-15`, `[slug]/comments.get.ts:6-9`, `[slug]/related.get.ts:10-13`. Building `{ siteUrl, wordpressUrl }` from runtime config: `[slug].get.ts:17-20`, `pages/[slug].get.ts:15-18` | A `getRoutePost(event)` and a `readOrigins(event)` in `server/services/` | fixed #681 |
| D4 | **Confirmed** (grep). The `#comentarios` anchor is hard-coded in `layers/articles/app/components/summary/Card.vue:118`, `layers/reading/app/components/article/Header.vue:74` and `layers/comments/app/components/CommentsSection.vue:3` | `shared/utils/noteAnchors.ts` already sets the precedent: one `commentsAnchor` constant | fixed #681 |
| D5 | Author names are joined two ways. `home/Featured.vue:120` and `nav/PublicationsPanel.vue:86` use `join(", ")`; `article/Byline.vue:77` and `search/Palette.vue:91` use `Intl.ListFormat`. The home page shows "A, B" in one band and "A y B" in the next | One `authorNames(authors)` util in `layers/articles/app/utils/` | fixed #681 |
| D6 | **Confirmed** (`node -e` over `es-ES.json`). The format labels are copied into `articleListing.formats.*`, `homeSubjects.formats.*`, `navPublicationsPanel.formats.*` and `subjectsFormats.formats.*.title` (plural), and into `article.formats.*` and `homeFeatured.formats.*` (singular). They mean the same everywhere | `common.formats.<key>` (singular and plural), read through `FORMAT_KEYS` | fixed #681 |
| D7 | The article total as a sum of format counts: `archive/app/composables/useArticleListing.ts:36-38` and `archive/app/pages/about.vue:30-32` | Return `total` from `/api/subjects` and the listing, or one util | fixed #681 |
| D8 | **Confirmed.** The custom type steps are listed by hand in `layers/design/app/theme/tv.ts:7-38` `twMergeConfig` and again in `layers/design/app/assets/main.css:75-149`. The list already lacks `reading-sm`, `h2-sm`, `h3-sm` and `quote-sm`, so tailwind-merge silently drops any of them used as a class next to a colour, which is the bug `tv.ts` exists to prevent | A spec that reads every `--text-*` name in `main.css` and compares it with the list, or generate the list from the CSS | fixed #681 |
| D9 | Each prerendered page's path is written twice: once in `definePageMeta`, once in its layer's `rendering.prerender`. `contact/nuxt.config.ts:9` with `contact.vue:23`, `publish/nuxt.config.ts:9` with `publish.vue:17`, `interest/nuxt.config.ts:15` with `interest-calculator.vue:19`, plus archive's list. A moved path silently stops being prerendered. `/suscripcion-confirmada/` (`newsletter-confirmed.vue:8`) reads no query string, so the README's rule says it should be prerendered, but no list has it | `defineRouteRules({ prerender: true })` in each page (`experimental.inlineRouteRules`), and drop the `prerender` arrays | open — `/suscripcion-confirmada/` is now prerendered; dropping the lists needs Nuxt's experimental `inlineRouteRules` |
| D10 | URLs built as strings when the page owns its path: `nuxt.config.ts:119-159` `llms.sections` (six hrefs, plus Spanish copy that repeats the locale file) and `layers/reading/app/composables/useScholarlyMeta.ts:38` `/colaboradores/${slug}/`. The README asks for links by route name | `router.resolve({ name: "author", … })` in `useScholarlyMeta`. Each layer contributes its own `llms` entry in its own `nuxt.config.ts` (defu concatenates arrays) | fixed #681 — the author URL only; the config runs before the router exists, so `llms` keeps its literal paths |
| D11 | The "validate only after the first failed submit" machinery appears twice: `InterestCalculatorForm.vue:79-113` and `InterestCalculatorAdvancedForm.vue:168-203`. Each has the same `failed` ref, `onError`, `onSubmit` reset, deep `watch(state)` and `watch(form.errors)` | A `useInterestFormValidation(form, list)` composable in the interest layer | fixed #681 |
| D12 | Which trackers are configured is computed three times: `tracking/app/plugins/consent.client.ts:5`, `trackers.client.ts:6` and `useCookiePreferences.ts:5` | One `activeTrackers(trackers)` util in the tracking layer | fixed #681 |
| D13 | The palette as hex, outside `main.css`: `nuxt.config.ts:43` theme-color `#3e5a6d`, `public/site.webmanifest:8-9`, and `.storybook/manager.ts:19-38` (eleven values). A palette change misses them | Read theme-color from one exported constant shared with the manifest. Note the copies in `main.css` | fixed #681 — `main.css` names the copies; a static manifest and Storybook's manager can't read its variables |
| D14 | The check-badge markup is repeated in `layers/forms/app/components/FormSuccessPanel.vue:5-9` and `layers/newsletter/app/components/NewsletterConfirmation.vue:3-7` | Reuse one component in the forms layer | fixed #681 |
| D15 | The WordPress comment wire format is declared in `e2e/vendors.ts:18` `WordpressComment` and again in `layers/articles/server/adapters/wordpress.ts:7`. The fakes aren't typed against the adapter, so a renamed field passes e2e. `layers/comments/server/adapters/wordpress.ts:17,37` also repeats the articles adapter's comments path and its 502 "WordPress is unavailable" | Export the type and the path from the articles adapter, and have e2e import them | fixed #681 |
| D16 | The year bounds 1900–2100 are set in `InterestCalculatorAdvancedForm.vue:126` `PARTS` and in `layers/interest/app/utils/interest.ts:23-24` | Export `EARLIEST_YEAR` and `LATEST_YEAR` and use them in `PARTS` | fixed #681 |

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | `articles/server/utils/hast.ts:26` `slugify`, `legacy/server/middleware/legacy.ts:3` `withoutTrailingSlashes`, `articles/server/mappers/articleBody.ts:107` and `mappers/page.ts:6` (hand-rolled `withTrailingSlash`), `shared/utils/normalizeText.ts` (a second NFD stripper, using `\p{Diacritic}` where `slugify` uses `\p{M}`) | Hand-rolled code for problems maintained libraries already solve | `ufo` (`withTrailingSlash`, `withoutTrailingSlash`, `joinURL`) and `@sindresorhus/slugify`, added to the app | fixed #681 — `ufo` only; `@sindresorhus/slugify` spells out symbols, which would move existing heading anchors |
| Q2 | `articles/server/mappers/articleBody.ts:105-129` `rehostImages` | **Likely.** ADR 0028 change 6 is only partly built. Only `img` on the site host is rewritten. `<a href>` links to `/wp-content/uploads/*.pdf`, and links to posts on the WordPress host (new posts after cutover), stay absolute, so each costs readers an extra 301 hop through Cloudflare and Nitro | Rewrite `a[href]` too: uploads go to the WordPress host, any other same-site or WordPress-host URL becomes root-relative | fixed #681 |
| Q3 | `articles/server/services/searchMatches.ts:18`, called by `api/articles/index.get.ts:66` and `api/search.get.ts:31` | When WordPress's search fails (`502`), the whole `/publicaciones/?query=` listing and `/buscar/` fail with it, even though the index could still answer. `withCommentCounts` already degrades this way | `.catch(() => new Set())`, logged through `serverErrors` | fixed #681 |
| Q4 | `archive/…/about/CallToAction.vue:2-30`, `home/Theses.vue:28,43`, `home/Subjects.vue:40`, `about/Model.vue:20,24`, `about/Values.vue:14`, `about/Intro.vue:100`, `articles/…/article/MediaFallback.vue:35-36`, `articles/app/assets/prose.css:82,88,114-115` | Components use raw palette shades (`huella-teal-*`, `ivory-*`, `secondary-50…600`, `huella-slate-*`) and per-instance colour overrides on `UButton`, instead of semantic tokens and `app.config` variants | Add an inverted-surface button variant in the design layer's `app.config` and semantic tokens for these surfaces | open — needs new semantic tokens and a button variant, which is a design change |
| Q5 | `articles/server/api/articles/[slug]/related.get.spec.ts` ("never relates a post carrying a hidden tag") | The mock returns 5 posts for a `perPage: 4` request, which WordPress can never do. The spec passes while B2 ships | Goes with B2's rewrite, where specs feed the index | fixed #681 |
| Q6 | `articles/server/mappers/tocItem.ts:16-23`, `articleBody.ts:38` (`clobber: []`) | **Likely.** Heading ids only avoid each other. A body heading "Autor" or "Citar", or a WordPress `id` kept as written, duplicates the page's `#autor`, `#citar`, `#mas-area`, `#comentarios` or `#nota-N`, so in-page links jump to the wrong place. The README says ids are ASCII and unique, but existing WordPress ids are kept verbatim | Seed `used` with the page's reserved anchors and slugify kept ids | fixed #681 — the page's own ids are reserved; WordPress ids stay as written, since old links point at them |
| Q7 | `layers/legacy/README.md` "Known gaps" ("Deleting the layer — once Search Console shows no traffic…") | A decision and project state written into a README; same class as #668 | Fold into #668 | open — covered by #668 |
| Q8 | `layers/design/app/theme/fileUpload.ts`, `checkbox.ts`, and `main.css:235` | **Confirmed** against the `@nuxt/ui` 4.13 theme. Publicar's file drop area renders as `<div role="button">` with no `cursor-pointer`, and the global rule covers only `button`. Checkbox and radio labels toggle on click, also with a default cursor. Breaks the owner's clickable-cursor rule | Add `cursor-pointer` to `fileUpload.base` and to the `checkbox` and `radioGroup` `label` slots, or widen the global rule to `[role=button], label[for]` | fixed #681 |
| Q9 | `app/plugins/devWarnings.client.ts:1-18` | A workaround plugin that monkey-patches `console.info` to hide a Vue notice, with a spec of its own. The owner's rule rejects workaround plugins | Delete it and the spec. The notice is dev-only noise | fixed #681 |
| Q10 | `layers/comments/server/adapters/wordpress.ts:10-11` `escapeHtml` | Hand-rolled escaping for a solved problem. It matters because the filing user is an Editor, who has `unfiltered_html` | `escape-html` or an equivalent maintained package | fixed #681 |
| Q11 | `app/composables/useCachedFetch.spec.ts` | A spec with no subject beside it. It tests `@joinery/nuxt`'s composable, which has its own spec, and breaks "specs sit beside their subject" | Delete it, or move any case it adds to `packages/nuxt` | fixed #681 |
| Q12 | `app/components/ErrorDebug.vue:2` `error__debug`, `eslint.config.ts:34` | **Confirmed** by grep. No CSS uses the class, and it needs a lint exception to exist | Drop the class and the ignore entry | fixed #681 |
| Q13 | `layers/reading/app/composables/useScholarlyMeta.ts:12` `"data-hid"` | **Confirmed** in `unhead` 3.5 (`tag.props["data-hid"] = tag.key`). The `key` already renders `data-hid`, so the line does nothing | Delete it | wont-fix — the finding is wrong: without it hydration doubles every citation tag, which `e2e/seo.spec.ts` catches |
| Q14 | `app/layouts/default.vue:20` | Imports `../../layers/articles/shared/constants` by relative path, where `useScholarlyMeta.ts:2` uses `#layers/articles/…` | Use `#layers/articles/shared/constants` | fixed #681 |
| Q15 | `package.json:3` `description` | "a WIP law blog redesign" is project state in the description, the same class as B6's copy | Say what it is: "Huella Legal, a law journal on Nuxt 4" | fixed #681 |
| Q16 | `layers/tracking/app/plugins/trackers.client.ts:4,20` | **Likely.** An `async` client plugin awaits a dynamic chunk import, which holds up app startup on every page once a GA ID is set | Mark it `parallel: true`, or register the hooks without awaiting | fixed #681 |
| Q17 | `layers/publish/server/api/submissions.post.ts:10-14,42-47`, `layers/contact/server/api/contact.post.ts:15-16` | The email subjects and the `KINDS` labels are Spanish hard-coded in server code. `KINDS` duplicates `publishForm.kind.items` | Read the labels from the locale file at build time, or keep one map that both sides import | fixed #681 — the labels; the subject lines stay in the routes, since only the editors read them |

## Security

| ID | Where | What goes wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| S1 | `articles/server/adapters/wordpress.ts:57` `listPostsMatching`, via `api/search.get.ts` and `api/articles/index.get.ts`. The palette fires a request per debounced prefix (`search/app/composables/useSearchPreview.ts:4,8`) | **Likely.** Every new `query` is a CDN miss, which pages through WordPress's `?search=` endpoint. Keys aren't normalised (`Derecho` and `derecho` are separate cache entries), and nothing limits the rate. A script looping random queries drives unbounded upstream reads, and the README says the WordPress host blocks machines that read too often. A block takes down every uncached read on the site | A Netlify rate-limit rule on `/api/search` and `/api/articles?query=`, plus a cache key normalised with `normalizeText` | open — cache key normalised in #681; the rate limit is still to do |

## Order

- B1 first. It is user-visible, and ADR 0028 counts it as done. A `_redirects` check in the
  deploy-preview walk would have caught it, so add one.
- B2 together with Q5. Rewriting the route over the index fixes the count and removes about 105
  WordPress reads a build, which also eases S1's blacklist risk.
- B3, B4 and B5 are independent, small and user-visible.
- D1 before Q3, since the shared cache helper is where the `catch` belongs.
- D4, D5 and D6 cross into `layers/reading`, `layers/comments` and `i18n/`, the other half's slice;
  merge them with any matching rows there.
- Cross-slice item for the other agent: `FilterPill` is exported from
  `app/components/listing/FilterPills.vue` and imported by `archive/…/useArticleListing.ts:2` and
  `archive/…/Results.vue:64`, which breaks the `types/` convention.
- Cross-slice item for the other agent: `/wp-json/wp/v2/comments` and the `$fetch` + `baseURL` +
  `unavailable` pattern repeat between `articles/server/adapters/wordpress.ts` and
  `comments/server/adapters/wordpress.ts`.
- Arbitrary Tailwind values (`Dialog.vue:19`, `Prose.vue:16`, `Byline.vue:14`, `home/Subjects.vue:40`)
  are already tracked in #671.
- B6 first: it's live copy in search results and a one-line change.
- Q8 and B7 next: both are small and visible to readers.
- D8 before anyone adds a type step, since the list is already out of date.
- D9 together with D10: both are about paths owned by `definePageMeta`, and D9 also covers the newsletter page the README says should be prerendered.
- B9 needs a `curl -I` on a preview first. If it's confirmed, fix it in the same place as `joinery.serverErrors`.
- B10 with the observability env: deriving it from `NUXT_SITE_ENV` also removes one env var.
- The rest are independent cleanups.
