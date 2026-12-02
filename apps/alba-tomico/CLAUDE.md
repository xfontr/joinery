# 🤖 @joinery/alba-tomico

See [README.md](./README.md) for the commands, the env vars and the test harness.

- **The port is pixel-perfect.** A change to how a page looks is an exception the owner approved,
  not a cleanup; the old site's source is the reference until the visual baseline exists.
- **Motion only moves what is already laid out.** An animation never changes a size, a gap, a
  position at rest or what sits above what; the static page stays the port. See the
  [README](./README.md#motion).
- **Every per-environment value and every secret is an env var with no default**, ImageKit's
  private key included, which never reaches the browser. Declare the key empty and let the
  `NUXT_`-prefixed var fill it at startup; list one a feature can't work without under
  `joinery.env`, and [`@joinery/nuxt-baseline`](../../packages/nuxt-baseline/README.md) fails a
  production build naming it. A new env var goes in `.env.example` with a row in the README table.
- **Local dev and e2e never read the live ImageKit account.** A content source gets a fake in the
  repo before `pnpm dev` or a spec reads it.
- **No UI copy is hard-coded.** It goes in [`i18n/locales/en.json`](./i18n/locales/en.json) and the
  component calls `t()`; `eslint.i18nKeys` rejects raw text and a missing key.
- **Domain logic lives in a layer**, per the [README](./README.md#layers): `genres` is the core and
  the only code that reads content, `gallery` is the one feature, and `app/` is the shell and the
  kit. A new read model is a route in `genres`, never a `server/` in a feature, and its vendor
  shapes map into the layer's types in `genres/server/mappers/`.
- **A photo renders through `GenresPhoto`, never a bare `<img>` or `NuxtImg`**, so it stays an
  ImageKit rendition with its size set. Its `sizes` need a screen key on every entry: an unkeyed
  one is cut for a 1 px screen.
- **Fake content lives in [`e2e/fakes.ts`](./e2e/fakes.ts) and feeds both preloads.** The build
  prerenders from it and the e2e server answers `/api/menu` from it, so the two must agree.
- **A genre is a body of work with its own page** (work, editorial, travel, still life); **a
  backdrop** is the photos behind a page that isn't one (home, contact). The old site called both
  a "view", which names neither, so new code takes the specific word.
- **Colour, type size, spacing, z-index and breakpoints reach a component only as tokens**: colour
  through Nuxt UI's `--ui-*` roles, the rest through the `--text-*`, `--spacing-*`, `--z-index-*`
  and `--breakpoint-*` tokens in
  [`layers/design/app/assets/main.css`](./layers/design/app/assets/main.css).
  `no-restricted-classes` in [`eslint.config.ts`](./eslint.config.ts) rejects everything else. A
  token change re-runs `pnpm brand:contrast apps/alba-tomico/layers/design/app/assets/main.css`
  and pastes its table into [`DESIGN.md`](./DESIGN.md).
- Typechecking runs on build (`typescript.typeCheck: "build"`), so `pnpm build` already covers what
  `pnpm typecheck` would.
- [`tsconfig.json`](./tsconfig.json) only references `./.nuxt/tsconfig.*.json`, which nothing
  commits, so `lint`/`typecheck`/`test` need the `nuxt-prepare` script — see
  [the root CLAUDE.md](../../CLAUDE.md#the-two-places-that-must-agree).
- The ESLint config is the nuxt flavour, which is **not** type-checked. Don't switch it.
- **`vitest.config.ts` and `playwright.config.ts` are wrappers over `@joinery/configs`.** Only this
  app's specifics are passed as options.
- [`e2e/server.ts`](./e2e/server.ts) stays a `node --import` preload even with nothing to fake: the
  preset's teardown fails the run when the server never recorded its console.
- [`app/pages/[...slug].vue`](./app/pages/[...slug].vue) answers every unmatched path with a 404.
  Without it Vue Router warns on the server for each one, and e2e fails on that log.
