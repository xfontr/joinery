# 📦 @joinery/marina-roustan

Nuxt 4 rebuild of Marina Roustan's website.

## Design

The brand, the tokens and their contrast table are in [`DESIGN.md`](./DESIGN.md); every token
lives in [`layers/design`](./layers/design), on Nuxt UI and Tailwind v4.

## Development

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server. Reads no live site |
| `pnpm build` | Production build into `.output/`. Also typechecks |
| `pnpm preview` | Preview the production build |
| `pnpm test` | Vitest. `pnpm test:coverage` adds coverage |
| `pnpm test:e2e` | Playwright against `.output/`. Build first, or run `nx test:e2e` |
| `pnpm exec nx nuxt-prepare @joinery/marina-roustan` | Regenerate `.nuxt` by hand; Nx already runs it before lint, typecheck, test and build |

## Content

The live site's 10 posts and its aviso legal, servicios and libro cáncer pages, migrated once
from WordPress and read through Nuxt Content. [`content.config.ts`](./content.config.ts) holds a
`posts` and a `pages` collection, and both answer at `/<slug>/`.

| Path | Holds |
| --- | --- |
| [`content/posts/`](./content/posts), [`content/pages/`](./content/pages) | One file per post or page: `title`, `seoTitle`, `slug`, `date`, `updated`, `description`, `image`, then the body |
| `public/media/` | The images they use, at WordPress's upload path, renamed to ASCII |

A post's `image` carries `imageWidth` and `imageHeight` in pixels, and an image in a body takes
`{width="…" height="…"}`, so both reserve their space before they load.

## Images

Every image goes through `<NuxtImg>` on the default IPX provider, Markdown bodies included. The
prerender writes each size a page asks for under `_ipx/`, so the deploy needs no image service.
IPX can't open a file whose name isn't ASCII, and the build fails naming the image.

## Copy

Every string a component shows is in [`i18n/locales/es.json`](./i18n/locales/es.json), read through
`@nuxtjs/i18n` with Spanish as the only locale. `eslint.i18nKeys` rejects raw text and a missing key.

## Environment

None is required yet. The first one a feature needs goes under `joinery.env` of
[`@joinery/nuxt`](../../packages/nuxt/README.md), the way
[huella-legal](../huella-legal/README.md#environment) lists its own.

| Variable | What it is |
| --- | --- |
| `NUXT_SITE_ENV` | `production` on the production deploy and `preview` on every other deploy, unset in dev, CI and e2e builds. Only `production` fails on an unset required variable |
| `NUXT_PUBLIC_SITE_URL` | Optional. Overrides the public origin set in `nuxt.config.ts`, with scheme |

`public.site.url` is a literal in [`nuxt.config.ts`](./nuxt.config.ts). A new variable goes in
[`.env.example`](./.env.example) and a row here.

## Deployment

GitHub Actions prerenders every route (`nx build-static`) and publishes `.output/public` to the
`marina-roustan` Cloudflare Pages project with `wrangler pages deploy`, as
[portfolio](../portfolio/README.md#deploy) does
([`deploy-marina-roustan.yml`](../../.github/workflows/deploy-marina-roustan.yml)). Cloudflare
only hosts.

| Trigger | Deploys |
| --- | --- |
| Push to `master` | Production, when [`deploy-ignore.sh`](./deploy-ignore.sh) finds a relevant change, an edit under `content/` included |
| Pull request | A preview on the `pr-<number>` branch, listed with every other app's in the PR's one previews comment ([`pr-previews.yml`](../../.github/workflows/pr-previews.yml)) |
| By hand | Production |

- `nx build-static` switches Nitro to its `cloudflare_pages_static` preset, which writes the
  route-rule headers, `@joinery/nuxt`'s `security` set included, to `.output/public/_headers`.
  `nx build`, which e2e serves, stays a Node server.
- `NUXT_SITE_ENV` is set by the workflow at build time, since a prerendered page bakes it in.
- `CLOUDFLARE_API_TOKEN` is shared with the portal and the portfolio. Fork and Dependabot PRs get
  none and pass without a preview.

## Rendering and caching

Every route is prerendered, and Cloudflare serves files only.

| Path | Rendering | Cached |
| --- | --- | --- |
| Pages, posts, `/_ipx/*` images | Prerendered at build | Cloudflare's default, `max-age=0, must-revalidate`: a browser asks again on every visit |
| `/_nuxt/*` | Built once, hashed | `immutable` for a year, from Nuxt's own route rules |

An edit reaches readers in one way: a push to `master` that touches the app or `content/`
rebuilds the whole site and deploys it, and the new deploy replaces every page at once.

## Testing

| Layer | Runs | Where | Command |
| --- | --- | --- | --- |
| `node` | Vitest on the [node preset](../../packages/configs/README.md) | `eslint.config.spec.ts` | `pnpm test` |
| `nuxt` | Vitest in a booted Nuxt app on happy-dom, via `@nuxt/test-utils` | `app/` | `pnpm test` |
| e2e | Playwright, Chromium only, at 390, 768 and 1280 px | [`e2e/`](./e2e) | `pnpm exec nx test:e2e @joinery/marina-roustan` |

Both configs wrap the [`@joinery/configs`](../../packages/configs/README.md) presets. Pages are
left out of coverage; Playwright covers them.

### e2e

Runs the built server on port 4350 with [`e2e/server.ts`](./e2e/server.ts) preloaded, which only
records server console output for now. Any console output fails a test, and every page spec runs an
axe scan. Conventions are in the [configs README](../../packages/configs/README.md#playwright).

## Next

| Need | Plan |
| --- | --- |
| SEO, robots, sitemap | The `seo` key of `@joinery/nuxt`, as alba-tomico turns it on |
| Coverage thresholds | Once there's code beyond the scaffold |
