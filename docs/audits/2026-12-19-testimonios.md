---
scope: "@joinery/testimonios"
commit: "9f6f723d"
---

# 🔎 Testimonios: the rebuild before cutover

## Context

A static read of every non-spec file in `apps/testimonios`: `app/` (less `app/lab/` and
`app/pages/lab/`), the five layers under `layers/`, `modules/rendering.ts`, `nuxt.config.ts`,
`i18n/locales/es.json`, the e2e helpers (`e2e/server.ts`, `e2e/fakes.ts`), `mocks/server.ts`, the
eslint, vitest and playwright configs and `deploy-ignore.sh`. The app README and the `catalog`
README were read against the code. `public/`, `mocks/content.json` and image assets are out of
scope, though `content.json` was used as a sample of live data.

**Confirmed** means one of three things: the code path was read end to end, from data source to
rendered markup; a mapper's logic was copied into a scratch Node script and run on the input given
(B5, B6, S1); or the behaviour of a dependency was read in its installed source (`@nuxt/image`
`runtime/image.js`, `nitropack` `core/index.mjs`). **Likely** means reasoned from the code but
dependent on live data or on how cutover is done. No vitest or build was run. A description that
starts with **High.** is a user-visible bug, a security hole or a broken page or deploy.

ESLint (with its `sonarjs` rules) and `pnpm unused:check` (knip) report nothing for the app at this
commit, so every finding here is from the read.

## Bugs

| ID | Where | What goes wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| B1 | `app/pages/contacto.vue:1-25`, the page template | **High.** **Confirmed.** `/contacto/` renders only the phone, email and address. It has no contact form, and its `lg:grid-cols-[6fr_5fr]` grid has only one child. [#711](https://github.com/xfontr/joinery/issues/711) asks for "/contacto/ with the contact form". The form only appears on the home, in `ContactBand`. Every "Solicitar un ejemplar" button on a book page (`layers/reading/app/components/libro/View.vue:30`) and the header's *Contacto* link go to a page where nobody can write | Render `<ContactBand :level="1" />` as the page and keep its `useSeoMeta`. `Band.vue:38` already documents `level` 1 as "when it is the page". Add a check to `e2e/pages.spec.ts` that `/contacto/` has the form | fixed |
| B2 | `app/pages/index.vue:42` `toBook`, `:62` `image: portrait?.src`; `app/components/portada/FaceTile.vue:9`; `app/components/people/ProtagonistGrid.vue:35`; `app/components/books/Bookshelf.vue:19`; `app/components/books/LatestBook.vue:7`; `layers/reading/app/components/libro/View.vue:64` | **High.** **Confirmed.** The home's wall of faces, its protagonist grid, its bookshelves and the volume pages' protagonist grids use a plain `<img>` on WordPress's original upload, not on [`CatalogPicture`](../../apps/testimonios/layers/catalog/app/components/CatalogPicture.vue). The README's Images section says the opposite. In the sample, originals are up to 3537 px wide, with a median of 832 px, and 2040×3072 is common. They are shown as ~200×250 tiles. `FaceTile` makes only tiles from index 120 onwards lazy, so the home loads 120 full-size originals eagerly above the fold. A volume page lazy-loads one original per protagonist | Pass a `Picture` instead of a URL string: `ProtagonistPortrait.image` and `Book.cover` become `Picture`. Render it with `CatalogPicture`. Give portraits `sizes="240px"`, the interview page's size, so the rendition is the same file and the deploy's file count doesn't grow. Give covers `sizes="360px"`, `LibroView`'s size. Overlaps [#714](https://github.com/xfontr/joinery/issues/714) | fixed |
| B3 | `layers/catalog/nuxt.config.ts:9` `image.domains` | **Likely.** The IPX allowlist hard-codes `www.testimoniosparalahistoria.com`, but WordPress's host comes from `NUXT_CONTENT_VENDOR_BASE_URL`. At cutover `SITE_URL` takes over the www host, so WordPress and its uploads must move to another host. From then on, `@nuxt/image` (`runtime/image.js:59-64`) returns the untouched source for any host that isn't listed. Every `CatalogPicture` then silently ships the full original, and the build stays green. `mocks/server.ts:13` hard-codes the same host | Derive `image.domains` from the host of `NUXT_CONTENT_VENDOR_BASE_URL` at build time, and do the same in the mock's passthrough | open |
| B4 | `modules/rendering.ts:32,38` `listContentRoutes` | **Confirmed.** `/api/libros` (`libros.get.ts:19`) drops the ~29 `obra`s whose title carries a series, because a volume page replaces them. The prerender still lists every `obra` slug, though. So `/obra/crisi-i-perspectiva/` is built alongside `/crisi-i-perspectiva/` with the same book, each page with a canonical at its own path, and both go in the sitemap. That is duplicate content for every copied volume | Filter those slugs out in `listContentRoutes`, using the same `toBookTitle(...).series` test, and leave their old URLs to [#716](https://github.com/xfontr/joinery/issues/716)'s redirects | open |
| B5 | `layers/catalog/server/mappers/protagonist.ts:40-43` `endsName` | **Confirmed.** A full stop after any word longer than three characters ends the name. Common Spanish abbreviations therefore split it. `Fco. Javier López Pérez` becomes `{ name: "Fco", role: "Javier López Pérez" }`, and `Sr. Juan Glez. Martín. Director general` becomes `{ name: "Juan Glez", role: "Martín. Director general" }`. The wrong name shows on the A–Z index, the wall, the grids, the interview's `<h1>` and the prev/next links. How many live titles are affected is unknown | Keep a set of name abbreviations (`fco`, `glez`, `fdez`, `hdez`, `mª`, …) that never end a name, and add the two titles above to `protagonist.spec.ts` | open |
| B6 | `layers/catalog/server/mappers/testimonio.ts:28` `toWrittenOn` | **Confirmed.** The overflow check compares only the day, so an out-of-range month rolls the date over. `Texto del 08/13/14` gives `2015-01-08` instead of `undefined`, and the page prints "Texto del 08.01.2015" | Also check `date.getUTCMonth() === Number(month) - 1` | fixed |

## Security

| ID | Where | What goes wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| S1 | `layers/catalog/server/mappers/testimonio.ts:12-21` `PDF_ONLY`, `toTestimonioBody`; rendered at `layers/reading/app/components/testimonio/View.vue:40` | **Confirmed.** A PDF-only body skips `toSafeHtml`, and the regex accepts any `href` that contains `/wp-content/uploads/…pdf`. The body `<a href="javascript:alert(document.cookie)//wp-content/uploads/x.pdf">PDF</a>` yields that string as `body.url`, which the PDF button renders as its `href`, giving stored XSS on the site's origin. Writing it takes a WordPress account with `unfiltered_html`, so the risk is low. The regex also leaves HTML entities in place, so `&amp;` reaches the URL undecoded | Parse the body with `parseHtml`, read the `<a>`'s decoded `href` and accept it only if `new URL(href)` is `https:` or `http:` with a path under `/wp-content/uploads/`. Otherwise treat the body as HTML | fixed |
| S2 | `layers/catalog/server/mappers/testimonio.ts` `toTestimonioBody` | **Confirmed.** A PDF-only body's `href` is taken raw from the HTML, so an entity such as `&amp;` reaches `body.url` undecoded and the PDF button links a URL that differs from the one WordPress stored. The host is not checked either, so a PDF on another site under a `/wp-content/uploads/` path is offered as the text | Read the `<a>`'s decoded `href` through `parseHtml` and accept it only on the WordPress host | open |

## Duplication

| ID | Copies | Consolidate into | Status |
| --- | --- | --- | --- |
| D1 | `app/pages/contacto.vue:3-22` re-types the left column of `layers/contact/app/components/contact/Band.vue:3-24` and leaves out the form column. This is B1 | `ContactBand` with `level` 1, as B1's fix | fixed |
| D2 | `site.contact` (phone, `phoneHref`, email, address) in `app/app.config.ts:1-10` and again in `layers/contact/app/app.config.ts:1-11` | The contact layer's `app.config.ts`. The app's copy overrides it silently, so an edit to one of them does nothing | open |
| D3 | "Turn a failed fetch into the page's error" is written five times: `app/pages/index.vue:72-78`, `app/pages/nuestros-protagonistas.vue:42-48`, `app/pages/prologos.vue:21-27`, `app/pages/reconocimientos.vue:25-31` and `layers/reading/app/composables/useCatalogRead.ts:25-31`. The four pages read `statusCode`/`statusMessage`, while `useCatalogRead` reads `status`/`statusText` | One helper, such as `throwFetchError(error)` in `app/utils`, or the three list pages on a list variant of `useCatalogRead` | open |
| D4 | The founder band, with its `I18nT` slots and hard-coded names, is in `app/pages/index.vue:9-22` and in `app/pages/nuestros-protagonistas.vue:11-24`. The copies have already drifted: only the home passes `scope="global"` | A `HomeFounderBand` component, or `HomeFounder` defaulting to that content | open |
| D5 | Name-or-role search filters in `app/components/people/AzIndex.vue:72-78` and `app/components/people/ProtagonistGrid.vue:70-78` | A `matchesPerson(person, query)` in `app/utils`, beside `normalizeText` | open |

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | `layers/catalog/server/api/obras/index.get.ts`, `layers/catalog/server/api/volumenes/index.get.ts`, `layers/catalog/server/mappers/volumen.ts:9` `toVolumen` (exported only for the latter), `app/types/ProtagonistPortrait.ts:6` `srcset` | No page, module or e2e test calls `/api/obras` or `/api/volumenes`, and nothing outside the lab sets `srcset`. The two routes still sit in the Cloudflare exclude list and the catalog README | Delete both routes, their README rows and their `nuxt.config.ts` excludes, and drop `srcset` (B2's fix replaces the field anyway) | open |
| Q2 | `app/components/people/ProtagonistGrid.vue:27` `:key="person.image"`, `app/components/books/Bookshelf.vue:8` `:key="book.cover"` | **Likely.** The keys are image URLs. A volume's grid merges its interviews and prologues, so someone with both, or two entries sharing one upload, gets duplicate keys, and Vue can patch the wrong tile while the search filters | Key on `person.to ?? person.name` and on `book.to ?? book.title` | fixed |
| Q3 | `app/types/ReceivedLetter.ts:6` | The comment says the old `/agradecimiento/<slug>/` page redirects to the letter's anchor. No redirect exists anywhere in the app or `public/`. [#716](https://github.com/xfontr/joinery/issues/716) is still open | Cut it to "the letter's anchor on `/reconocimientos/`" until #716 lands the redirect | fixed |

## Order

1. **B1**, a one-file swap that also settles D1. It's the most visible gap: the contact page is the
   site's only way to write, and every book page sends people there.
2. **B2**, then **B3**. B2 moves every picture onto `CatalogPicture`, which makes B3 the only thing
   left between a cutover and full-size originals everywhere. Do both before #714 measures anything.
3. **S1** and **B4**, small and independent: one mapper change and one filter in `rendering.ts`.
4. **D3**, then **D2**, **D4** and **D5**. D3 unifies the `status`/`statusCode` mix before more
   pages copy it.
5. **B5** and **B6**, after running the mapper over the full index to count affected titles.
   **Q1** to **Q3** whenever those files are open anyway.
