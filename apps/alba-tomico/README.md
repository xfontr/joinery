# 📦 @joinery/alba-tomico

Nuxt 4 port of Alba Tomico's photography portfolio, pixel for pixel from the old site, with
ImageKit as its content source.

## Layers

| Layer | Kind | What it owns |
| --- | --- | --- |
| `design` | Core | Every token, on Nuxt UI and Tailwind v4 |
| `genres` | Core | The content: `/api/genres/<genre>`, `/api/backdrops/<home\|contact>`, `/api/menu`, the server-side scatter layout, `GenresPhoto`, its `photo` image provider and the types |
| `gallery` | Feature | Every page but the 404, each page's search tags, the prerender list, and the menu: the navigation bar, the landing menu, the full menu with its carousels, and which way each page change pans |

The rules match [huella-legal's](../huella-legal/CLAUDE.md): the kit (`app/components/`,
`app/composables/`, `i18n/`) uses only itself, cores use themselves and the kit, and features also
use cores but never another feature, except that a feature's page may render one.
`eslint.layerBoundaries` in [`eslint.config.ts`](./eslint.config.ts) enforces it.

## Design

The tokens and their contrast table are in [`DESIGN.md`](./DESIGN.md); every token lives in
[`layers/design`](./layers/design), on Nuxt UI and Tailwind v4.

## Development

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server, on the fake ImageKit in [`mocks/`](./mocks/server.ts). Reads no live site |
| `pnpm build` | Production build into `.output/`, prerendering every page. Also typechecks |
| `pnpm preview` | Preview the production build |
| `pnpm test` | Vitest. `pnpm test:coverage` adds coverage |
| `pnpm test:e2e` | Playwright against `.output/`. Build first, or run `nx test:e2e` |
| `pnpm exec nx nuxt-prepare @joinery/alba-tomico` | Regenerate `.nuxt` by hand; Nx already runs it before lint, typecheck, test and build |

## Environment

Same mechanism as [huella-legal](../huella-legal/README.md#environment): a variable a feature
needs goes under `joinery.env` in its layer's `nuxt.config.ts`, checked by
[`@joinery/nuxt-baseline`](../../packages/nuxt-baseline/README.md). ImageKit's key is listed in
[`layers/genres`](./layers/genres/nuxt.config.ts).

| Variable | What it is |
| --- | --- |
| `NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY` | ImageKit's private key. Server-only, read by [`@joinery/content`](../../packages/content/README.md#imagekit); a production build fails without it |
| `NUXT_SITE_ENV` | `production` on the production deploy and `preview` on every other deploy, unset in dev, CI and e2e builds. Only `production` fails on an unset required variable or is indexable, and only a build with it set reads the live account |

A new variable goes in [`.env.example`](./.env.example) and a row here.

## Content

Every genre and backdrop is an ImageKit folder, read with `useContent(event).getGallery(folder)`
and mapped in [`layers/genres/server/mappers/`](./layers/genres/server/mappers), so no vendor shape
reaches the browser. [0046](../../docs/decisions/0046-alba-tomico-discovery.md) maps the folders,
the `front` cover tag and the sort order.

| ImageKit | App |
| --- | --- |
| Folder `home`, `contact` | A backdrop |
| Folder `work`, `editorial`, `travel`, `still-life` | A genre; each subfolder a project |
| Tag `front` | The project's cover |
| `customMetadata.en` | The alt, or `photo.alt` from the copy when empty, as every file is today |

- **Every photo renders through [`GenresPhoto`](./layers/genres/app/components/GenresPhoto.vue)**,
  a `NuxtImg` on the [`photo`](./layers/genres/app/providers/photo.ts) provider: width and height
  from the file, renditions as `?tr=w-…,h-…,q-90`. Its `sizes` keys are `image.screens` in
  [`nuxt.config.ts`](./nuxt.config.ts).
- A srcset entry at least as wide as the file serves the file itself, so a photo is never upscaled
  or re-encoded at full size. The owner's exports are already compressed, and a 2880 px rendition of a
  2800 px file came out at twice its bytes.
- The menu carousel and the landing rotation only show a rendition once
  [`useLoadedPhotos`](./layers/genres/app/composables/useLoadedPhotos.ts) has decoded it.
- Every page is prerendered, crawling from the genres listed in
  [`layers/gallery/nuxt.config.ts`](./layers/gallery/nuxt.config.ts), so the scatter's physics runs
  once per build and an ImageKit upload reaches the site through the rebuild below. An unknown path
  still renders on the server, as a 404.

### Fakes

Prerendering reads content during `nuxt build`, so the build preloads
[`mocks/server.ts`](./mocks/server.ts) as `pnpm dev` does. Unless `NUXT_SITE_ENV` is set, it points
the vendor at a local URL only its MSW handlers answer, serving
[`e2e/fakes.ts`](./e2e/fakes.ts) through `@joinery/content/testing`. Dev, CI and e2e builds never
reach the live account; a deploy always does.

## Search

| What | Where |
| --- | --- |
| Title, description, canonical, share card | [`usePageSeo`](./layers/gallery/app/composables/usePageSeo.ts) on each page, the card cut from one of its photos at 1200 × 630; `nuxt-seo-utils` signs the title with the site's name |
| Site URL and name | `site` in [`nuxt.config.ts`](./nuxt.config.ts) |
| `robots.txt` | `joinery.seo`'s `@nuxtjs/robots`; search engines are let in, and crawlers that train models are turned away |
| `sitemap.xml` | `joinery.seo`'s `@nuxtjs/sitemap`, written after the prerender from every page that came out indexable |

Both files are prerendered. A build without `NUXT_SITE_ENV=production`, so every local, CI, e2e and
preview build, serves `noindex`, disallows every crawler and writes an empty sitemap.

## Motion

The site reads as one strip, left to right: contact, the landing, the menu, a genre, a project.
A page change pans the way the strip runs, from [`strip.ts`](./layers/gallery/app/utils/strip.ts).

| What moves | How |
| --- | --- |
| Page changes and the menu opening | View transitions (`experimental.viewTransition`); the pan's direction is a transition type, the keyframes are in [`main.css`](./layers/design/app/assets/main.css) |
| A cover opening its project | The cover and the project's first photo share the `cover` transition name ([`useCarriedCover`](./layers/gallery/app/composables/useCarriedCover.ts)); back on the genre, the page lands where the cover was |
| A project's photos | GSAP ScrollTrigger from 500 px up: scrolling down or sideways slides the strip, and each photo zooms out to whole as it comes into view ([`useFilmstrip`](./layers/gallery/app/composables/useFilmstrip.ts)); narrower, they stack |
| The scatter's photos | GSAP ScrollTrigger: each drifts at a speed set by its size ([`driftTravel`](./layers/gallery/app/utils/driftTravel.ts)) |
| Scrolling | Lenis, stepped on GSAP's ticker ([`lenis.client.ts`](./app/plugins/lenis.client.ts)) |
| The invert toggle, the menu card, the grid's covers, the landing title | CSS transitions and the `--ease-*` and `--animate-rise` tokens |

`prefers-reduced-motion` turns every one of them off.

## Deployment

GitHub Actions builds and Netlify hosts, as for
[huella-legal](../huella-legal/README.md#deployment), through the same shared workflow
([`deploy-alba-tomico.yml`](../../.github/workflows/deploy-alba-tomico.yml)). The `alba-tomico`
Netlify project holds the build command, the publish directory and `NUXT_SITE_ENV` per context.

| Trigger | Deploys |
| --- | --- |
| Push to `master` | Production, when something the build reads changed |
| Pull request | A preview, listed with every other app's in the PR's one previews comment ([`pr-previews.yml`](../../.github/workflows/pr-previews.yml)) |
| By hand | Production |
| Upload to ImageKit | Production, built by Netlify itself through the project's `ImageKit upload` build hook |

- The project's builds stay active, since a stopped project ignores its build hooks;
  [`netlify.toml`](./netlify.toml) cancels every Git-triggered build instead.
- `ALBA_TOMICO_NETLIFY_SITE_ID` is a repo variable, `ALBA_TOMICO_NETLIFY_BUILD_HOOK` a secret holding
  the hook's URL, `ALBA_TOMICO_IMAGEKIT_PRIVATE_KEY` a copy of the Netlify project's
  `NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY` that Actions masks in logs, and
  `NETLIFY_AUTH_TOKEN` is shared with huella-legal. Fork and Dependabot PRs get none of them and pass
  without a preview.
- Never flag the Netlify variable as secret: the API then hands the CLI a masked value, and every
  route of a build on GitHub fails to prerender with a 502.

## Copy

Every string is in [`i18n/locales/en.json`](./i18n/locales/en.json), carried over from the old
site's `locales/en.json`.

## Testing

| Layer | Runs | Where | Command |
| --- | --- | --- | --- |
| `node` | Vitest on the [node preset](../../packages/configs/README.md) | `modules/`, every layer's `server/` and `shared/`, and `eslint.config.spec.ts` | `pnpm test` |
| `nuxt` | Vitest in a booted Nuxt app on happy-dom, via `@nuxt/test-utils` | `app/` and every layer's `app/` | `pnpm test` |
| e2e | Playwright, Chromium only, at 1280 px | [`e2e/`](./e2e) | `pnpm exec nx test:e2e @joinery/alba-tomico` |

Both configs wrap the [`@joinery/configs`](../../packages/configs/README.md) presets. Pages are
left out of coverage; Playwright covers them.

### e2e

Runs the built server on port 4340 with [`e2e/server.ts`](./e2e/server.ts) preloaded, which serves
the same fakes the build prerendered from, for `/api/menu`'s runtime read, and records server
console output. Any console output fails a test, and every page spec runs an
axe scan. Conventions are in the [configs README](../../packages/configs/README.md#playwright).
