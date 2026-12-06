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

`date` and `updated` are Madrid wall-clock times, `YYYY-MM-DDTHH:mm:ss`, which the feed and the structured data turn into instants. A post's `image` carries `imageWidth` and `imageHeight` in pixels, and an image in a body takes
`{width="…" height="…"}`, so both reserve their space before they load.

## Images

Every image goes through `<NuxtImg>` on the `ipxStatic` provider, Markdown bodies included, set
explicitly because the `cloudflare_pages` preset would otherwise resolve to `none` and ship the
originals. `pnpm dev` uses the `ipx` provider instead, since `ipxStatic` serves no `/_ipx` route
there. The prerender writes each size a page asks for under `_ipx/`, so the deploy needs no
image service. IPX can't open a file whose name isn't ASCII, and the build fails naming the image.

- Quality is 70 for every size, set once under `image` in [`nuxt.config.ts`](./nuxt.config.ts).
- Illustrations and cards ask for `format="webp"`. The files keep the source's extension, so
  Cloudflare labels them `image/png` or `image/jpeg`, which browsers sniff past for images.
- The image at the top of a page carries `fetchpriority="high"`; every other image is
  `loading="lazy"`.

## Fonts

Inter Tight is declared upright and italic by the design layer, and only the upright face is
preloaded. The italic file is fetched, swapped in, by a page that sets italic text: the book title
in the cancer band.

## Copy

Every string a component shows is in [`i18n/locales/es.json`](./i18n/locales/es.json), read through
`@nuxtjs/i18n` with Spanish as the only locale. `eslint.i18nKeys` rejects raw text and a missing key.

## Environment

The contact form needs three. The Turnstile site key is baked into the pages at build, so the
deploy workflow passes it from the `MARINA_ROUSTAN_TURNSTILE_SITE_KEY` repository variable and a
production build fails without it. The two secrets are variables of the `marina-roustan` Cloudflare
Pages project, which the Function reads per request; the build never sees them.

| Variable | What it is |
| --- | --- |
| `NUXT_SITE_ENV` | `production` on the production deploy and `preview` on every other deploy, unset in dev, CI and e2e builds. Only `production` fails on an unset required variable |
| `NUXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key, at build time |
| `NUXT_TURNSTILE_SECRET_KEY` | Turnstile secret, a Cloudflare Pages variable |
| `NUXT_MAIL_API_KEY` | Resend API key, a Cloudflare Pages variable. Mail goes out from `web@marinaroustan.com`, a domain Resend must have verified |
| `NUXT_FORMS_SLOW_REPLIES_UNTIL` | Optional, `YYYY-MM-DD`. The contact page says replies are slower through that day |
| `NUXT_PUBLIC_SITE_URL` | Optional. Overrides the public origin set in `nuxt.config.ts`, with scheme |
| `NUXT_MAIL_TO` | Optional. Overrides the inbox the contact form writes to |

`public.site.url` is a literal in [`nuxt.config.ts`](./nuxt.config.ts). A new variable goes in
[`.env.example`](./.env.example) and a row here.

## Deployment

GitHub Actions builds with Nitro's `cloudflare_pages` preset (`NITRO_PRESET=cloudflare_pages nx
build`), which prerenders every page, and publishes `dist` to the `marina-roustan` Cloudflare Pages
project with `wrangler pages deploy`
([`deploy-marina-roustan.yml`](../../.github/workflows/deploy-marina-roustan.yml)). The pages are
files; `/api/*`, the contact form's endpoints, runs as a Pages Function.

| Trigger | Deploys |
| --- | --- |
| Push to `master` | Production, when [`deploy-ignore.sh`](./deploy-ignore.sh) finds a relevant change, an edit under `content/` included |
| Pull request | A preview on the `pr-<number>` branch, listed with every other app's in the PR's one previews comment ([`pr-previews.yml`](../../.github/workflows/pr-previews.yml)) |
| By hand | Production |

- The preset writes the route-rule headers, `@joinery/nuxt`'s `security` set included, to
  `dist/_headers`, and a `_routes.json` that sends only `/api/*` to the Function. Every other
  request is a file, outside the Functions quota of 100,000 requests a day on the free plan.
  `nx build` without the preset, which e2e serves, stays a Node server.
- `/api/contact` has no rate limit in code, since a Pages Function can't bind Cloudflare's rate
  limiter. Every send needs a fresh single-use Turnstile token until go-live, when the free plan's
  one rate-limiting rule (per IP, 10-second window) goes on `/api/contact` in the dashboard of the
  marinaroustan.com zone.
- Cloudflare answers a missing path with `dist/404.html` at status 404. That file is a
  client-rendered shell, so the not-found page shows once the app has loaded.
- `NUXT_SITE_ENV` is set by the workflow at build time, since a prerendered page bakes it in.
- `CLOUDFLARE_API_TOKEN` is shared with the portal and the portfolio. Fork and Dependabot PRs get
  none and pass without a preview.

## Legacy URLs

[`public/_redirects`](./public/_redirects) sends the old WordPress paths to their new home with a
301, and the preset appends its own 404 fallback after them. Cloudflare matches a trailing slash
exactly, so a path is listed with and without it.

| Old | New |
| --- | --- |
| `/servicios/`, `/libro-cancer/` | `/terapias/`, the second at the cancer band |
| `/blog/`, `/blog/page/N/`, `/category/*`, `/author/*`, `/<slug>/feed/` | `/publicaciones/`, or its `/pagina/N/` |
| `/feed/` | `/feed.xml` |
| `/testarea/` | `/` |
| `/wp-content/uploads/*` | `/media/*` |

`/wp-admin`, `/wp-login.php`, `/wp-json` and `/xmlrpc.php` fall through to the 404, since
`_redirects` can't answer a 410. [`e2e/legacy.spec.ts`](./e2e/legacy.spec.ts) runs the file through
`wrangler pages dev`, since the e2e server doesn't read it.

## SEO

The `seo` key of [`@joinery/nuxt`](../../packages/nuxt/README.md) supplies the canonical, Open Graph
and `robots.txt`, `@nuxtjs/sitemap` the sitemap and `nuxt-schema-org` the structured data. All of it
is prerendered, so `NUXT_SITE_ENV` at build decides the result: anything but `production` writes a
`Disallow: /` `robots.txt`, a `noindex` on every page and an empty sitemap.

| Path | What it is |
| --- | --- |
| Every page | A canonical at its own path, a description and an `og:image`, from the layout unless the page sets its own. A title is the whole `<title>`; the site name is not appended |
| Structured data | The layout adds Marina as `Person` and the practice as `ProfessionalService`; a post adds a `BlogPosting` |
| `/sitemap.xml`, `/robots.txt` | Every prerendered page; `/lab/**` and `/lab2/**` are left out and `noindex` |
| `/feed.xml` | RSS 2.0 of every post, newest first, from [`server/routes/feed.xml.get.ts`](./server/routes/feed.xml.get.ts) |
| `/llms.txt` | `nuxt-llms`, with the sections listed in `nuxt.config.ts` and a link to each post and page as Markdown |
| `/favicon.svg`, `/site.webmanifest` | The m under a rising sun, and the manifest with its theme colour. `favicon.ico` and every PNG in `public/` are renders of `favicon.svg`, the PNGs without its rounded corners; change the SVG and re-render them |

## Rendering and caching

Every page is prerendered. Only `/api/*` runs code.

| Path | Rendering | Cached |
| --- | --- | --- |
| Pages, posts | Prerendered at build | Cloudflare's default, `max-age=0, must-revalidate`: a browser asks again on every visit |
| `/_ipx/*`, `/media/*` images | Prerendered at build | `max-age=86400`: their names carry no hash, so a replaced image shows within a day |
| `/_nuxt/*` | Built once, hashed | `immutable` for a year, from Nuxt's own route rules |
| `/api/contact`, `/api/replies` | A Pages Function, per request | Never |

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
