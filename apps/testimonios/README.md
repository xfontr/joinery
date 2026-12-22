# 📰 @joinery/testimonios

Testimonios para la Historia, a website rebuild (Nuxt 4).

## Development

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server against the [fake WordPress](#dev-mocks), never testimoniosparalahistoria.com |
| `pnpm dev:api` | Dev server against the live WordPress. Only when the fakes can't show it |
| `pnpm build` | Production build into `.output/`. Also typechecks |
| `pnpm preview` | Preview the production build |
| `pnpm cache:clear` | Empty the local `catalog` and `content` caches so the next request rereads WordPress. Both `dev` commands run it first |
| `pnpm test` | Vitest. `pnpm test:coverage` adds coverage |
| `pnpm test:e2e` | Playwright at 390, 768 and 1280 px against `.output/` and a fake WordPress. Build first, or run `nx test:e2e` |

### Dev mocks

`pnpm dev` preloads [`mocks/server.ts`](./mocks/server.ts), an MSW fake of WordPress serving
[`mocks/content.json`](./mocks/content.json). An unknown slug is a `404`, and any request to
testimoniosparalahistoria.com fails as a network error, so dev never reaches the live site. The one
exception is a `GET` under `/wp-content/uploads/`, which the image module reads to resize.
[`renditions.ts`](./layers/catalog/server/middleware/renditions.ts) keeps each resized picture in
`.nuxt/cache/renditions/`, so a face is cut once and not on every load; `cache:clear` leaves it. E2E
preloads its own fake from [`e2e/server.ts`](./e2e/server.ts), seeded from
[`e2e/fakes.ts`](./e2e/fakes.ts).

`content.json` is a sample read from the live site's public HTML on 11 Dec 2026: 26 interviews (two
of them PDF-only), 4 prologues, 4 `obra`s, 9 letters, `aviso-legal` and the 14 volumes they name,
with those volumes' pages (cover and copy only) added on 19 Dec; five truncated page titles were
written out by hand.
Bodies, titles, dates, Yoast descriptions and featured images are the live ones; the volume term ids
are made up, since only REST shows them. Images point at the live uploads, where they stay.

## Content

Every read goes through the [`catalog`](./layers/catalog/README.md) layer, on `@joinery/content`'s
WordPress provider.

Previews and production build from the live WordPress, which serves `entrevista`, `prologo`,
`obra`, `agradecimiento` and `volumen` over REST since
[#680](https://github.com/xfontr/joinery/issues/680)'s snippet. Dev and e2e keep their fakes. No
snapshot of the site is committed: it would be the HTML scrape
[0051](../../docs/decisions/0051-testimonios-discovery.md) turned down.

Reproduce a deploy build locally (it reads the live WordPress):

```sh
NUXT_SITE_ENV=preview NITRO_PRESET=cloudflare_pages pnpm exec nuxt build
```

## Pages

The [`reading`](./layers/reading) layer holds every page read from the catalog, on `/lab/a`'s tokens.

| Route | Template |
| --- | --- |
| `/` | The home from `/lab/a`: the wall of 160 faces, earliest volume first, the collection's books, the latest letters, and the copy and quotes in the locale file. `LATEST_VOLUME` names the featured volume |
| `/nuestros-protagonistas/` | Every interview A to Z or book by book, narrowed by a search or a volume. The filters live in the URL (`q`, `libro`, `orden`) and apply after hydration, since the page is prerendered without them |
| `/libros/` | Every title by collection, narrowed by `serie` or `ambito` in the URL, each with its count and best-known names |
| `/entrevista/:slug/`, `/prologo/:slug/` | Testimonio: the text, or a button to its PDF, the volume it is listed on with some of the others in it, then the previous and next A to Z |
| `/obra/:slug/` | Libro, one of the other titles |
| `/:slug/` | The page shell: a volume's page on Libro, with its protagonists, or a `STANDARD_PAGES` page such as `aviso-legal` on the standard prose layout. Any other slug is a 404 |

A new legal page is a WordPress page plus its slug in
[`STANDARD_PAGES`](./layers/catalog/shared/constants.ts); a new volume is its page and terms in
`VOLUME_PAGES`, its field in `VOLUME_FIELDS`, and `LATEST_VOLUME` once it is the newest.

## Rendering

Every page is a file. Cloudflare Pages has no `isr`, so nothing in between: a page is prerendered at
build time or it is a `404`.

| Route | Mode |
| --- | --- |
| `/`, `/404.html`, `/llms.txt`, `/robots.txt`, `/sitemap.xml` | Prerendered, from `nitro.prerender.routes` |
| `/entrevista/:slug/`, `/prologo/:slug/`, `/obra/:slug/`, the shell's pages | Prerendered. [`modules/rendering.ts`](./modules/rendering.ts) lists every slug from WordPress, about 118 list requests |
| `/nuestros-protagonistas/`, `/libros/`, `/prologos/`, `/reconocimientos/`, `/contacto/` and every other page | Prerendered, as Nuxt lists every static page and `crawlLinks` follows the rest. A build with no WordPress prerenders only the first row, less `/` |
| `/api/testimonios/**`, `/api/obras/**`, `/api/cartas`, `/api/libros`, `/api/volumenes/**`, `/api/pages/**` | Build time only, excluded from the Function. A page's data ships in its `_payload.json` |
| Any other `/api/*`, the contact `POST` and Nuxt UI's icons among them | Live, on the Function |

- `"/**": { prerender: true }` tells the client every page has a `_payload.json`, and keeps the
  ~6,000 routes out of the app manifest every visitor downloads.
- A build only lists slugs with `NUXT_CONTENT_VENDOR_BASE_URL` set. CI's e2e build sets none,
  prerenders only the listed routes, and serves the rest at runtime from its fakes.
- Each page is two files, `index.html` and `_payload.json`: about 12,200 at
  [0051](../../docs/decisions/0051-testimonios-discovery.md)'s 6,100 pages, under the free plan's
  20,000 a deploy. `wrangler pages deploy` refuses a deploy past it, and the live one stays.

### How a WordPress edit reaches readers

WordPress sends no webhook, so an edit waits for the next production build:

| Trigger | When |
| --- | --- |
| Schedule | Every third day at 05:00 UTC, the cron in [`deploy-testimonios.yml`](../../.github/workflows/deploy-testimonios.yml) |
| By hand | *Run workflow* on `Deploy / Testimonios`, for an urgent correction |
| A merge to `master` | Whenever the app changes |

Cloudflare Pages swaps every file at once on deploy, so no stale page outlives it. A WordPress
plugin calling GitHub's `workflow_dispatch` on publish would make it immediate; it needs a GitHub
token stored in WordPress, which is the owner's call.

## Images

Portraits and covers stay on the WordPress host and reach the page through
[`CatalogPicture`](./layers/catalog/app/components/CatalogPicture.vue), on `@nuxt/image`'s
`ipxStatic` provider as in marina-roustan: the prerender writes each rendition a page asks for under
`_ipx/`, so Cloudflare Pages serves it as a file and no image service is paid for or provisioned.
The [`catalog`](./layers/catalog/nuxt.config.ts) layer sets it, since the `cloudflare_pages` preset
would otherwise resolve to `none` and ship WordPress's originals; `pnpm dev` uses `ipx`.

- Every rendition is a file, and the free plan caps a deploy at 20,000. About 6,100 pages and their
  payloads take some 12,200, so a picture gets **one** rendition per frame size, at twice that size
  (`densities="x2"`): 5,800 interview portraits at one size each still fit, at two they wouldn't.
- So a portrait is cut for one frame wherever it shows, `PORTRAIT_FRAME`, and a cover for
  `COVER_FRAME` ([`constants.ts`](./layers/catalog/shared/constants.ts)): the home's wall and
  shelves and a volume's grid reuse the testimonio and book pages' files and add none.
- Every picture sets its stored `width` and `height`; one WordPress keeps no size for is dropped.
- An upload IPX can't read, such as one WordPress links but no longer holds, is logged as
  `[images] no rendition` and skipped, so the page shows a broken picture and the deploy goes on.
  The sample's ROMERO I TOMÀS portrait is one.
- Quality 70 and WebP. The files keep the source's extension, so Cloudflare labels them
  `image/jpeg` or `image/png`, which browsers sniff past for images.
- The picture at the top of a page takes `priority` (`fetchpriority="high"`); the faces a phone
  shows on the home's wall take `eager`; every other is `loading="lazy"`.
- `/_ipx/*` is cached a day: a rendition's name carries no hash, so a replaced upload shows within
  a day of the next deploy.

## Baseline

[`nuxt.config.ts`](./nuxt.config.ts) turns on the
[`@joinery/nuxt`](../../packages/nuxt/README.md) features every site app
starts with: `seo`, `errorHead`, `performance`, `security`, `serverErrors`. A variable a feature can't work without goes under
`joinery.env`, which fails a production build naming it; `@joinery/content` checks the vendor's own the same way.

## Legacy URLs

[`public/_redirects`](./public/_redirects) sends the old WordPress paths the app dropped to their
new home with a 301, per [0051](../../docs/decisions/0051-testimonios-discovery.md)'s URL table. The
preset appends its 404 fallback after them, and Cloudflare applies a rule before it serves a file
at the same path. A literal path is listed with and without its trailing slash, since Cloudflare
matches it exactly.

| Old URL | Goes to |
| --- | --- |
| `/obra/<slug>/` of an `obra` that copies a volume, and the post `/obra/biografies-emprenedores-1/` | That volume's page |
| `/volumen/<term>/` | The volume page that lists the term in `VOLUME_PAGES`; `proleg` to `/prologos/`; a flag, a series or a volume with no page to `/` |
| `/agradecimiento/<slug>/` | `/reconocimientos/#<slug>` |
| `/reconocimientos/<n>/` | `/reconocimientos/` |
| `/test/`, a copy of a volume page | `/biografies-emprenedores-2/` |
| `/category/obra/`, `/feed/`, `/comments/feed/` | `/` |
| Yoast's twelve sitemaps | `/sitemap.xml` |

[`e2e/legacy.spec.ts`](./e2e/legacy.spec.ts) runs the file through `wrangler pages dev`, since the
e2e server doesn't read it, and fails when a `VOLUME_PAGES` term has no rule to its page.

| Gap | Note |
| --- | --- |
| `/wp-content/…`, `/wp-admin/…`, `/wp-login.php`, `/wp-json/…` | Not forwarded: they need WordPress's own hostname, which exists only after cutover |
| `/?s=<term>` | Renders the home page: a rule can't match a query |
| `/elementor-pagina-30883/`, `/elementor-pagina-30407/` | 404. The second is volume 15's only page, which `VOLUME_PAGES` doesn't list yet: [#745](https://github.com/xfontr/joinery/issues/745) |

## SEO

The `seo` key of [`@joinery/nuxt`](../../packages/nuxt/README.md) supplies the canonical and
`robots.txt`, `@nuxtjs/sitemap` the sitemap and `nuxt-schema-org` the structured data. All of it is
prerendered, so `NUXT_SITE_ENV` at build decides the result: anything but `production` writes a
`Disallow: /` `robots.txt` and a `noindex` on every page.

| Path | What it is |
| --- | --- |
| Every page | A canonical at its own path |
| Structured data | The publisher as the `Organization` identity in `nuxt.config.ts`, with `WebSite` and `WebPage`; an interview or prologue adds an `Article` |
| `/sitemap.xml`, `/robots.txt` | Every prerendered page |
| `/llms.txt` | `nuxt-llms`, with the sections listed in `nuxt.config.ts` |

No RSS feed: [0051](../../docs/decisions/0051-testimonios-discovery.md) drops the WordPress feeds.

## Design

Every token lives in [`layers/design`](./layers/design), on Nuxt UI and Tailwind v4, taken from
the approved lab rather than the live site, since the redesign changes the brand. Colour reaches a
component only through a Nuxt UI role: eslint rejects a palette step or a named colour. A dark band
carries `data-dark`, which re-points the roles at light text, and the portada `data-dark="hero"`.

`pnpm brand:contrast apps/testimonios/layers/design/app/assets/main.css` prints the contrast table
and fails on any pair below 4.5:1. A token change re-runs it.

## Components

[`app/components/`](./app/components/) is the kit lab A is built from, on Nuxt UI over the design
layer, one folder per thing shown: `shell`, `base`, `portada`, `home`, `quotes`, `books`, `people`
and `letters`, plus `directory` and `shelf` for the protagonists and books pages' sections. The contact band is not here.

| Rule | Why |
| --- | --- |
| `site.nav` in [`app.config.ts`](./app/app.config.ts) holds route names, and the header links one only once a page has it | A section not built yet never prerenders as a 404 |
| Links end in `/` (`nuxtLink.trailingSlash: "append"`) | Every page is a folder's `index.html`, so a bare path costs a redirect |
| The portada's faces take no focus and name themselves in `alt` | 160 silent tab stops stood between a keyboard and the content |

## Design lab

`pnpm dev` serves the lab at `/lab`; a production build strips every `/lab` route. It is a visual
reference for the build, never imported by the site.

`/lab/a` is the direction the client approved from
[#560](https://github.com/xfontr/joinery/issues/560): a wall of faces that glides in to the
best-known ones, then the editor's letter, the collection and an A–Z index of the protagonists.

[`app/lab/`](./app/lab/) holds the shared pieces and [`fixtures.ts`](./app/lab/fixtures.ts), the
portraits, covers, quotes and letters copied from the live site. Roles the live site leaves out were
filled in by hand. The reference sites are in [`docs/benchmarks/`](../../docs/benchmarks/), under
`used-for: [testimonios]`.

## Contact form

[`layers/contact`](./layers/contact) is marina-roustan's contact form on
[`@joinery/forms`](../../packages/forms/README.md), through [`layers/forms`](./layers/forms): name,
email, message and a consent box, behind Turnstile and a honeypot. `POST /api/contact` emails
`direccio@testimoniosparalahistoria.com` through Resend, from `web@testimoniosparalahistoria.com`,
with the time the sender consented. Every field is capped, on the server too.

`ContactBand` is lab A's night band: phone, email and address beside the form, and the slow-reply
notice while `NUXT_FORMS_SLOW_REPLIES_UNTIL` names a day. It closes the home and is the whole of
`/contacto/`, at `level` 1. The details are in the layer's
[`app.config.ts`](./layers/contact/app/app.config.ts).

## Error pages

[`app/error.vue`](./app/error.vue) renders inside the layout, as huella-legal's does: a 404 links
home, any other status offers a retry and a way home. A missing path on Cloudflare Pages gets the
prerendered `404.html` at status 404.

## Environment

The contact form needs three. The Turnstile site key is baked into the pages at build, so the
deploy workflow passes it from the `TESTIMONIOS_TURNSTILE_SITE_KEY` repository variable and a
production build fails without it. The two secrets are variables of the `testimonios` Cloudflare
Pages project, which the Function reads per request; the build never sees them.

| Variable | What it is |
| --- | --- |
| `NUXT_CONTENT_VENDOR_BASE_URL` | The WordPress site root, without `/wp-json`. Required: a production build fails without it |
| `NUXT_SITE_ENV` | `production` on the production deploy and `preview` on every other deploy, unset in dev and CI |
| `NUXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key, at build time |
| `NUXT_TURNSTILE_SECRET_KEY` | Turnstile secret, a Cloudflare Pages variable |
| `NUXT_MAIL_API_KEY` | Resend API key, a Cloudflare Pages variable. Mail goes out from `web@testimoniosparalahistoria.com`, a domain Resend must have verified |
| `NUXT_FORMS_SLOW_REPLIES_UNTIL` | Optional, `YYYY-MM-DD`. Replies are announced as slower through that day |
| `NUXT_MAIL_TO` | Optional. Overrides the inbox the contact form writes to |

## Deployment

GitHub Actions builds with Nitro's `cloudflare_pages` preset (`NITRO_PRESET=cloudflare_pages nx
build`), which prerenders every page, and publishes `dist` to the `testimonios` Cloudflare Pages
project with `wrangler pages deploy`
([`deploy-testimonios.yml`](../../.github/workflows/deploy-testimonios.yml)). Production is
[testimonios-a8l.pages.dev](https://testimonios-a8l.pages.dev) until cutover.

| Trigger | Deploys |
| --- | --- |
| Push to `master` | Production, when [`deploy-ignore.sh`](./deploy-ignore.sh) finds a relevant change |
| Pull request | A preview on the `pr-<number>` branch, listed in the PR's previews comment ([`pr-previews.yml`](../../.github/workflows/pr-previews.yml)) |
| Every third day, or by hand | Production, the way a WordPress edit reaches the site ([how](#how-a-wordpress-edit-reaches-readers)) |

- The preset writes a `_routes.json` that sends only the live `/api/*` routes to the Function;
  every other request is a file, outside the free plan's 100,000 Function requests a day.
- The preset also writes the route-rule headers, `@joinery/nuxt`'s `security` set included, to
  `dist/_headers`. [`e2e/security.spec.ts`](./e2e/security.spec.ts) pins them. The CSP limits
  framing, plugins, `<base>` and form targets only, so Turnstile and the WordPress uploads host load
  without an allowlist.
- A Pages Function can't bind Cloudflare's rate limiter, so `/api/*` has no limit in code. At
  cutover the free plan's one rate-limiting rule (per IP, 10-second window) goes on `/api/contact`
  in the testimoniosparalahistoria.com zone's dashboard; a `pages.dev` host has no zone to hold it.
- No telemetry is wired, as on [marina-roustan](../marina-roustan/README.md), so no reader data is
  sent anywhere.
- Field p75 TTFB and LCP therefore come from the Chrome UX Report once the domain points here:
  PageSpeed Insights shows the origin's, and the BigQuery `country_es` tables the readers' region.
- Cloudflare answers a missing path with `dist/404.html` at status 404.
- `NUXT_SITE_ENV` is set by the workflow at build time, since a prerendered page bakes it in.
