# 📰 @joinery/testimonios

Testimonios para la Historia, a website rebuild (Nuxt 4).

## Development

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server against the [fake WordPress](#dev-mocks), never testimoniosparalahistoria.com |
| `pnpm build` | Production build into `.output/`. Also typechecks |
| `pnpm preview` | Preview the production build |
| `pnpm test` | Vitest. `pnpm test:coverage` adds coverage |
| `pnpm test:e2e` | Playwright at 390, 768 and 1280 px against `.output/` and a fake WordPress. Build first, or run `nx test:e2e` |

### Dev mocks

`pnpm dev` preloads [`mocks/server.ts`](./mocks/server.ts), an MSW fake of WordPress serving
[`mocks/content.json`](./mocks/content.json). An unknown slug is a `404`, and any request to
testimoniosparalahistoria.com fails as a network error, so dev never reaches the live site. E2E
preloads its own fake from [`e2e/server.ts`](./e2e/server.ts), seeded from
[`e2e/fakes.ts`](./e2e/fakes.ts).

`content.json` is a sample read from the live site's public HTML on 11 Dec 2026: 26 interviews (two
of them PDF-only), 4 prologues, 4 `obra`s, 9 letters, `aviso-legal` and the 14 volumes they name.
Bodies, titles, dates, Yoast descriptions and featured images are the live ones; the volume term ids
are made up, since only REST shows them. Images point at the live uploads, where they stay.

## Content

Every read goes through the [`catalog`](./layers/catalog/README.md) layer, on `@joinery/content`'s
WordPress provider.

`entrevista`, `prologo`, `obra`, `agradecimiento` and `volumen` are hidden from REST until the owner
adds [#680](https://github.com/xfontr/joinery/issues/680)'s snippet, so the deploy has nothing to
prerender them from. Until then, every deploy build preloads the dev mock (`NODE_OPTIONS` in
[`deploy-testimonios.yml`](../../.github/workflows/deploy-testimonios.yml)), so previews and the
`pages.dev` production show the sample. Once #680 lands, deleting those two lines makes the build
read the live site, with nothing to change in the app. No snapshot of the site is committed: it
would be the HTML scrape [0051](../../docs/decisions/0051-testimonios-discovery.md) turned down.

A build with `NUXT_CONTENT_VENDOR_BASE_URL` set prerenders `/entrevista/antoni-daura-i-jorba/`, the
proof that a deploy renders from the content source until `testimonio-page` lists every interview.
CI's e2e build sets none, and serves the page at runtime instead.

## Baseline

[`nuxt.config.ts`](./nuxt.config.ts) turns on the
[`@joinery/nuxt`](../../packages/nuxt/README.md) features every site app
starts with: `env`, `seo`, `errorHead`, `performance`, `security`, `serverErrors`. A variable a feature can't work without goes under
`joinery.env`, which fails a production build naming it.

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
and `letters`. The contact band is not here.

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

## Environment

| Variable | What it is |
| --- | --- |
| `NUXT_CONTENT_VENDOR_BASE_URL` | The WordPress site root, without `/wp-json`. Required: a production build fails without it |
| `NUXT_SITE_ENV` | `production` on the production deploy and `preview` on every other deploy, unset in dev and CI |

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
| By hand | Production, the way a WordPress edit reaches the site |

- The preset writes a `_routes.json` that sends only `/api/*` to the Function; every other request
  is a file, outside the free plan's 100,000 Function requests a day.
- Cloudflare answers a missing path with `dist/404.html` at status 404.
- `NUXT_SITE_ENV` is set by the workflow at build time, since a prerendered page bakes it in.
- The free plan caps a deploy at 20,000 files; [0051](../../docs/decisions/0051-testimonios-discovery.md)
  measured the site at about 6,100 pages.
