# 🤖 @joinery/alba-tomico

See [README.md](./README.md) for the commands, the env vars and the test harness.

- **The port is pixel-perfect.** A change to how a page looks is an exception the owner approved,
  not a cleanup; the old site's source is the reference until the visual baseline exists.
- **Motion only moves what is already laid out.** An animation never changes a size, a gap, a
  position at rest or what sits above what; the static page stays the port. See the
  [README](./README.md#motion).
- ImageKit's private key never reaches the browser. An env var a feature can't work without goes
  under `joinery.env`, and a new one gets a row in the README table.
- **Local dev and e2e never read the live ImageKit account.** A content source gets a fake in the
  repo before `pnpm dev` or a spec reads it.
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
- A token change in [`layers/design/app/assets/main.css`](./layers/design/app/assets/main.css)
  re-runs `pnpm brand:contrast apps/alba-tomico/layers/design/app/assets/main.css` and pastes its
  table into [`DESIGN.md`](./DESIGN.md).
- Typechecking runs on build (`typescript.typeCheck: "build"`), so `pnpm build` already covers what
  `pnpm typecheck` would.
- [`e2e/server.ts`](./e2e/server.ts) stays a `node --import` preload even with nothing to fake: the
  preset's teardown fails the run when the server never recorded its console.
- [`app/pages/[...slug].vue`](./app/pages/[...slug].vue) answers every unmatched path with a 404.
  Without it Vue Router warns on the server for each one, and e2e fails on that log.
