# 🤖 @joinery/huella-legal

See [README.md](./README.md) for the env vars, the i18n wiring and the telemetry setup.

- **Nothing in [`nuxt.config.ts`](./nuxt.config.ts) reads `process.env` but a build-time option**, as
  `image.domains` does. The site's origin is a literal; the WordPress root, tokens, keys and the
  telemetry URLs are env vars. One a feature can't work without goes under `joinery.env` in the
  `nuxt.config.ts` of the layer that uses it, and a new one gets a row in the README table.
- Copy keys follow the [naming convention](./README.md#copy-keys). There is no TMS, so never wire
  `@joinery/i18n` or the translations server back in.
- **Domain logic lives in a Nuxt layer under `layers/`**, one directory per domain, beside `app/`
  rather than inside it: Nuxt auto-registers only `<rootDir>/layers/*`, so never add an `extends`
  array. Behaviour every site shares comes from `@joinery/nuxt`'s `joinery` key instead.
  A concern several domains share, such as `forms` (the honeypot and Turnstile), gets a layer too,
  and other layers reach its server code through Nitro's auto-import, never a relative path.
  `app/` stays thin, with no domain logic of its own. A layer's view-model types go in
  `shared/types/`, one per file, and its `server/` maps vendor shapes into them, so an `Entry` never
  reaches the browser. Those mappers go in `server/mappers/`, one file per view model and named for
  it; `server/utils/` is only for helpers that know nothing about the domain, so a cached read that
  several routes share goes in `server/services/`. A vendor client that one layer calls goes in
  `server/adapters/`, named for the vendor, so it stays out of Nitro's auto-imports.
  No component sits bare at a layer's `app/components/` root: it carries the layer's name there
  (`NewsletterBand`) or goes in a folder naming what it belongs to (`article/Byline.vue`, which
  registers `ArticleByline`). Page files are named in English after their route, the URL living in
  `definePageMeta`'s `path`. The cross-project rules are in
  [`conventions.md`](../../docs/concepts/conventions.md).
  A layer declares caching for its own routes under `rendering` in its `nuxt.config.ts`, never in
  [`modules/rendering.ts`](./modules/rendering.ts).
  Its links go under `nav` in its `app/app.config.ts`; the shell's `useSiteNav` only arranges those
  keys, and every other link reads `useAppConfig().nav`.
  **`articles` is the core: its routes are the only code that calls `useContent`, and a feature
  layer is app-side only, reading those routes through `useCachedFetch`.** A new read model is a
  route in the core, not a `server/` in the feature. A new layer needs its own config, its own
  domain logic, or to be something you'd switch off whole; a page that only renders a core model
  joins the feature whose task it serves.
  `eslint.layerBoundaries` in [`eslint.config.ts`](./eslint.config.ts) enforces which layer may use
  which: a component that needs another feature's component takes it through a slot its page fills,
  and a kit composable that needs a layer takes it as an argument.
- Typechecking runs on build (`typescript.typeCheck: "build"`), so `pnpm build` is slow and already
  covers what `pnpm typecheck` would.
- Both telemetry halves are off when their URL is unset, which is why local dev ships nothing. Keep
  that property when adding instrumentation.
- The server observability plugin wraps `nitroApp.h3App.handler` by hand, for reasons
  [`@joinery/observability`](../../packages/observability/README.md#gotchas) explains. Don't
  replace it with the standard instrumentation.
- **The span is named for the matched route, never the raw path.** It opens under the concrete URL
  because nothing has matched yet, and `end()` renames it. Keep the query string out of both the name
  and `http.route` — a 404 never matches a route, so the fallback is what a crawler hits, and leaving
  the query on it mints an unbounded number of operation names.
  [`observability.spec.ts`](./server/plugins/observability.spec.ts) pins it.
- A packaged vendor's wire format belongs in that package's `testing` entry, never in `e2e/`.
  Test-only code never goes under `layers/`, `app/` or `server/`.
- `mocks/` is dev's MSW preload and its fake WordPress, never read by a spec. `pnpm dev` must
  not reach huellalegal.com, so a new WordPress route needs a handler before dev can show it.
- **No `toHaveScreenshot`.** Baselines failed every page PR while the design still moves; the
  [README](./README.md#e2e) says when they come back. Assert on roles, text and status instead.
