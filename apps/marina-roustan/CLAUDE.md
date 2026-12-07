# 🤖 @joinery/marina-roustan

See [README.md](./README.md) for the commands, the env vars and the test harness.

- A CMS or vendor host is an env var, like every per-environment value. One a feature can't work
  without goes under `joinery.env`, and a new one gets a row in the README table.
- **Local dev and e2e never read the live site.** A content source or vendor gets a fake in the
  repo before `pnpm dev` or a spec reads it.
- A token change in [`layers/design/app/assets/main.css`](./layers/design/app/assets/main.css)
  re-runs `pnpm brand:contrast apps/marina-roustan/layers/design/app/assets/main.css` and pastes its
  table into [`DESIGN.md`](./DESIGN.md).
- Typechecking runs on build (`typescript.typeCheck: "build"`), so `pnpm build` already covers what
  `pnpm typecheck` would.
- [`e2e/server.ts`](./e2e/server.ts) stays a `node --import` preload even with nothing to fake: the
  preset's teardown fails the run when the server never recorded its console.
- [`app/pages/[...slug].vue`](./app/pages/[...slug].vue) renders the post or page whose `slug` matches, and answers any other path with a 404.
  Without it Vue Router warns on the server for each one, and e2e fails on that log.
