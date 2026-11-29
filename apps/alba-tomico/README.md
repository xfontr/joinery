# 📦 @joinery/alba-tomico

Nuxt 4 port of Alba Tomico's photography portfolio, pixel for pixel from the old site, with
ImageKit as its content source.

## Layers

| Layer | Kind | What it owns |
| --- | --- | --- |
| `design` | Core | Every token, on Nuxt UI and Tailwind v4 |
| `genres` | Core | The content: `/api/genres/<genre>`, `/api/backdrops/<home\|contact>`, `/api/menu`, the server-side scatter layout and the types |
| `gallery` | Feature | Every page but the 404, and the prerender list |
| `menu` | Feature | The navigation bar, the landing menu and the full menu with its carousels |

The rules match [huella-legal's](../huella-legal/CLAUDE.md): the kit (`app/components/`,
`app/composables/`, `i18n/`) uses only itself, cores use themselves and the kit, and features also
use cores but never another feature, except that a feature's page may render one.
`eslint.layerBoundaries` in [`eslint.config.ts`](./eslint.config.ts) enforces it. A cross-layer
import reads `#layers/<name>/…`.

## Design

The tokens and their contrast table are in [`DESIGN.md`](./DESIGN.md); every token lives in
[`layers/design`](./layers/design), on Nuxt UI and Tailwind v4.

## Development

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server. Reads no live site |
| `pnpm build` | Production build into `.output/`, prerendering every page. Also typechecks |
| `pnpm preview` | Preview the production build |
| `pnpm test` | Vitest. `pnpm test:coverage` adds coverage |
| `pnpm test:e2e` | Playwright against `.output/`. Build first, or run `nx test:e2e` |
| `pnpm exec nx nuxt-prepare @joinery/alba-tomico` | Regenerate `.nuxt` by hand; Nx already runs it before lint, typecheck, test and build |

## Environment

Same mechanism as [huella-legal](../huella-legal/README.md#environment): a variable a feature
needs goes under `requiredEnv` in [`nuxt.config.ts`](./nuxt.config.ts), checked by
[`modules/requiredEnv.ts`](./modules/requiredEnv.ts). None is listed yet; ImageKit's key joins it
when the genres read it.

| Variable | What it is |
| --- | --- |
| `NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY` | ImageKit's private key. Server-only, read by [`@joinery/content`](../../packages/content/README.md#imagekit); nothing reads it until the genres leave the mock |
| `NUXT_SITE_ENV` | `production` on the production deploy and `preview` on every other deploy, unset in dev, CI and e2e builds. Only `production` fails on an unset required variable |

A new variable goes in [`.env.example`](./.env.example) and a row here.

## Content

Every genre and backdrop still comes from
[`layers/genres/server/adapters/mock.ts`](./layers/genres/server/adapters/mock.ts), with grey SVG
placeholders from `/mock-photos/<seed>.svg` at the sizes the mock declares. ImageKit is already the
configured vendor, and `useContent(event).getGallery(folder)` is what replaces the mock.

Every page is prerendered, crawling from the genres listed in
[`layers/gallery/nuxt.config.ts`](./layers/gallery/nuxt.config.ts), so the scatter's physics runs
once per build. An unknown path still renders on the server, as a 404.
[0046](../../docs/decisions/0046-alba-tomico-discovery.md) has why.

## Deployment

GitHub Actions builds and Netlify hosts, as for
[huella-legal](../huella-legal/README.md#deployment)
([`deploy-alba-tomico.yml`](../../.github/workflows/deploy-alba-tomico.yml)). The `alba-tomico`
Netlify project holds the build command, the publish directory and `NUXT_SITE_ENV` per context.

| Trigger | Deploys |
| --- | --- |
| Push to `master` | Production, when [`netlify-ignore.sh`](./netlify-ignore.sh) finds a relevant change |
| Pull request | A preview, linked in one PR comment |
| By hand | Production |
| Upload to ImageKit | Production, built by Netlify itself through the project's `ImageKit upload` build hook |

- The project's builds stay active, since a stopped project ignores its build hooks;
  [`netlify.toml`](./netlify.toml) cancels every Git-triggered build instead.
- `ALBA_TOMICO_NETLIFY_SITE_ID` is a repo variable, `ALBA_TOMICO_NETLIFY_BUILD_HOOK` a secret holding
  the hook's URL, and `NETLIFY_AUTH_TOKEN` is shared with huella-legal. Fork and Dependabot PRs
  get none of them and pass without a preview.

## Copy

Every string is in [`i18n/locales/en.json`](./i18n/locales/en.json), carried over from the old
site's `locales/en.json`.

## Testing

| Layer | Runs | Where | Command |
| --- | --- | --- | --- |
| `node` | Vitest on the [node preset](../../packages/configs/README.md) | `modules/`, every layer's `server/` and `shared/`, and `eslint.config.spec.ts` | `pnpm test` |
| `nuxt` | Vitest in a booted Nuxt app on happy-dom, via `@nuxt/test-utils` | `app/` and every layer's `app/` | `pnpm test` |
| e2e | Playwright, Chromium only, at 390, 768 and 1280 px | [`e2e/`](./e2e) | `pnpm exec nx test:e2e @joinery/alba-tomico` |

Both configs wrap the [`@joinery/configs`](../../packages/configs/README.md) presets. Pages are
left out of coverage; Playwright covers them.

### e2e

Runs the built server on port 4340 with [`e2e/server.ts`](./e2e/server.ts) preloaded, which only
records server console output for now. Any console output fails a test, and every page spec runs an
axe scan. Conventions are in the [configs README](../../packages/configs/README.md#playwright).
