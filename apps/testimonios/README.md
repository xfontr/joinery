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
