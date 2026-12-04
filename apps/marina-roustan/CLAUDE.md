# 🤖 @joinery/marina-roustan

See [README.md](./README.md) for the commands, the env vars and the test harness.

- **The site's origin is a literal in [`nuxt.config.ts`](./nuxt.config.ts); every per-environment
  value, a CMS or vendor host included, and every secret is an env var with no default.** Declare
  the key empty and let the `NUXT_`-prefixed var fill it at startup, so one build runs in every
  environment. List one the feature can't work without under `joinery.env`, taking
  [`@joinery/nuxt-baseline`](../../packages/nuxt-baseline/README.md) for it, and a production build
  fails naming it. Never re-check it per request. A new env var goes in `.env.example` with a row in the README table.
- **Local dev and e2e never read the live site.** A content source or vendor gets a fake in the
  repo before `pnpm dev` or a spec reads it.
- **Colour reaches a component only through Nuxt UI's `--ui-*` roles** (`bg-muted`, `text-primary`,
  `border-accented`…). Tokens live only in
  [`layers/design/app/assets/main.css`](./layers/design/app/assets/main.css), and
  `no-restricted-classes` in [`eslint.config.ts`](./eslint.config.ts) rejects any palette step and
  any arbitrary type or colour value. A token change re-runs `pnpm brand:contrast
  apps/marina-roustan/layers/design/app/assets/main.css` and pastes its table into
  [`DESIGN.md`](./DESIGN.md).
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
- [`app/pages/[...slug].vue`](./app/pages/[...slug].vue) renders the post or page whose `slug` matches, and answers any other path with a 404.
  Without it Vue Router warns on the server for each one, and e2e fails on that log.
