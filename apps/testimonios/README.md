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

## Design mock-ups

[`designs/`](./designs/) holds the raw HTML, CSS and JS directions from
[#560](https://github.com/xfontr/joinery/issues/560). They open straight from disk, with no build.

| Page | Direction |
| --- | --- |
| [`designs/a.html`](./designs/a.html) | Muro: a light page that opens on a live wall of 300 faces with a paper card over it |
| [`designs/b.html`](./designs/b.html) | Revista: a sepia wall under a large serif headline, then an editor's letter |
| [`designs/c.html`](./designs/c.html) | Nocturna: the whole site at night, columns of faces drifting behind the headline |
| [`designs/d.html`](./designs/d.html) | Rostros: B with about 50 recognisable people, large, named and static, around the headline |

The portraits, covers, quotes and contact details are copied from the live site. Job titles the
live site leaves out were filled in by hand in `designs/stars.js` and `designs/data.js`. The
reference sites are in [`docs/benchmarks/`](../../docs/benchmarks/), under
`used-for: [testimonios]`.

## Environment

| Variable | What it is |
| --- | --- |
| `NUXT_CONTENT_VENDOR_BASE_URL` | The WordPress site root, without `/wp-json`. Required: a production build fails without it |
| `NUXT_SITE_ENV` | `production` on the production deploy and `preview` on every other deploy, unset in dev and CI |
