# 📦 @joinery/nuxt

One Nuxt module holding what the sites share: env checks, SEO, headers, performance, hydration.
Every feature is off until an app turns its key on, so an app's config says what it runs. The
favicon check is the exception: it has no key, so no app can forget it.
[0047](../../docs/decisions/0047-shared-nuxt-baseline.md) has why it is a module, not a layer.

```ts
modules: ["@nuxtjs/i18n", "@joinery/nuxt"],

joinery: {
    env: [],
    seo: { aiCrawlers: "block", sitemap: true },
    performance: true,
},
```

## Features

| Key | Options | What it does |
| --- | --- | --- |
| `env` | `["NUXT_…"]` | Fails a production build (`NUXT_SITE_ENV=production`) naming every unset var; warns `nuxt dev`. A layer lists its own, and Nuxt joins the arrays |
| `seo` | `aiCrawlers: "block"`, `sitemap`, `schemaOrg` | Installs `@nuxtjs/robots` and `nuxt-seo-utils`, plus `@nuxtjs/sitemap` and `nuxt-schema-org` when asked. `robots.header: false` and `site.separator: "-"` sit under the app's own values; `"block"` disallows crawlers that train models |
| `head` | `ogImage?` | Sets `<html lang>` from the i18n locale, on error pages too, and a 1200×630 default card image, which `seo` makes absolute |
| `errorHead` | — | Auto-imports `useErrorHead(() => error.status)` for `error.vue`: the `error.head` title and `noindex`, above the layout's head |
| `cachedFetch` | — | Auto-imports `useCachedFetch`: `useFetch` that keeps each response for the whole visit and fetches again only on `refresh()`. Nuxt's default reuses data only while hydrating, so a lazy section or a second visit to a page fetches it again. `cached: false` opts a call out. `createNuxtConfig` then bans `useFetch` and `useLazyFetch` |
| `performance` | — | Inlines styles, prefetches links on interaction only (it owns `prefetchOn`, since Nuxt fills its own default first), and drops prefetch and script preload from production builds |
| `hydration` | — | Holds the entry script until `load` or the first interaction, and replays a click made before hydration |
| `security` | — | HSTS, `nosniff`, `DENY` framing, referrer, permissions and `frame-ancestors` CSP on every route. A header the app sets wins |
| `serverErrors` | — | Keeps a `5xx` or `404` out of Netlify's CDN cache and logs every handled `5xx` with its cause |

Always on: a production build (`NUXT_SITE_ENV=production`) fails with no `favicon.ico` or
`favicon.svg` in `public/`, its layers' included. `invariants:check` fails an app with a
`deploy-<app>.yml` that doesn't load this module.

`seo`, `head` and `errorHead` need `@nuxtjs/i18n` listed before this module, or the build fails; `errorHead` also needs an `error.head` key. The third-party SEO modules are this
package's dependencies, so an app lists none of them.

## Rules

`pnpm invariants:check` holds all four.

- **A feature needs two apps turning it on.** One used by a single app goes back into that app.
- **It changes how a site is built, served and indexed, never what it renders.** No components, no
  `app/` folder; shared UI follows [0036](../../docs/decisions/0036-huella-legal-owns-its-design-system.md).
- **Apps only.** No package may depend on it.
- A feature is `src/features/<key>/module.ts` and at least one spec, listed in
  [`src/module.ts`](./src/module.ts), with its runtime files beside it under `runtime/`.

## E2E

A feature whose behaviour only shows in a browser keeps a bare app in `src/features/<key>/fixture/`
with only that key on, and its spec in `e2e/`. `pnpm test:e2e` builds the fixture and runs Playwright
against it. `hydration`'s checks that a tap made while the entry script is held is replayed once.

## Gotchas

- Third-party modules install through `moduleDependencies`, keyed by a path resolved from here. Their
  defaults go in its `defaults`, never inline options, which would beat the app's own key.
- `@nuxtjs/sitemap` resolves a different pnpm peer variant of `nuxt-site-config` than the others, so
  it shows up twice in `_installedModules`; only one copy's plugins register.
- Runtime files import from `#app`, which this package maps to `nuxt/app` for its own typecheck;
  inside an app, Nuxt's alias wins, so the app's own Nuxt instance is the one used.
- `createUseFetch` must come from `#app/composables/fetch`, or Nuxt injects no keys and the call
  throws. `nuxt/app` doesn't export it, so `tsconfig.json` points that path at Nuxt's file for the
  typecheck, and `package.json` maps it to `nuxt/app` so specs can mock it.
