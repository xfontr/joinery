# 📦 @joinery/configs

Shared ESLint, Vitest, Playwright and TypeScript presets every project wraps, and the Nx plugin that wires `.nuxt`.

Raw TypeScript, tagged `type:config`: it depends on nothing in the workspace. The Nuxt apps
and `packages/forms` extend no tsconfig preset (they reference Nuxt's generated ones), so a compiler
option added here doesn't reach them.

## Layout

One folder per tool under `src/`, each sorted the same way:

| Where | What it is | Who imports it |
| --- | --- | --- |
| Tool folder root | A preset | A project's config file |
| `setup/` | Wiring the preset hooks in itself | Nobody directly |
| `utils/` | A test helper | Specs, as `@joinery/configs/<tool>/utils/<name>` |

ESLint has `lib/` (one file per concern, mapped in [`lib/README.md`](./src/eslint/lib/README.md))
and `rules/` (in-house `joinery/*` rules, each with a `RuleTester` spec).

## Usage

```ts
import { eslint, vitest } from "@joinery/configs";

export default eslint.createNodeConfig(); // or createVueConfig() / createNuxtConfig()
export default vitest.createNodeConfig(); // or createVueConfig(viteConfig) / createNuxtConfig({ root })
```

```json
{ "extends": "@joinery/configs/tsconfig/node.json" }
```

`tsconfig/base.json` is strict plus `noUncheckedIndexedAccess`; every non-Nuxt consumer extends
`node.json`.

## Vitest

- Coverage runs on `test:coverage`, never `test`. A project needs `@vitest/coverage-v8` in its own
  `devDependencies`. Every project gets the same 40% floor on lines, statements, functions and branches, and there
  is no per-project override. `COVERAGE_THRESHOLDS=off` disables it (the portal deploy sets it).
- **Any console output fails the test** ([`consoleGuard.ts`](./src/vitest/setup/consoleGuard.ts),
  [0032](../../docs/decisions/0032-console-output-policy.md)). Stub it with
  `vi.spyOn(console, "warn").mockImplementation(() => {})` and assert on the spy.
- This package's own `test:e2e` runs its `browser` Vitest project, the specs that launch
  Playwright; `test` and `test:coverage` leave them out.

### How much of the machine a check takes

Outside CI, [`budget.ts`](./src/vitest/utils/budget.ts) sets Vitest's workers and the tasks the root
commands give Nx, from the machine's total memory and cores:

| Machine | Nx tasks × Vitest workers |
| --- | --- |
| 8 GB, 8 cores | 1 × 3 |
| 16 GB, 10 cores | 2 × 3 |
| 32 GB, 10 cores | 3 × 3 |
| 64 GB, 16 cores | 3 × 5 |

Checks aim for a third of the memory. To give them more or less, set `JOINERY_CHECKS_GB` in the root
`.env`; `--parallel`, `NX_PARALLEL` and `--maxWorkers` still win for one run. It's a target, not a
hard limit: ESLint and typecheck processes aren't counted. Don't use `VITEST_MAX_WORKERS`, which also
splits the shared `nuxt` project below across workers.

### Nuxt apps

`createNuxtConfig({ root, nodeSpecs?, setupFiles?, blankMessages?, coverageExclude? })`
builds three projects, each covering the app root and every `layers/*`:

| Project | Specs | Environment |
| --- | --- | --- |
| `node` | `server/`, `shared/`, `modules/`, `tools/`, plus `nodeSpecs` | Node, Nitro globals stubbed by [`stubs.ts`](./src/vitest/setup/stubs.ts) |
| `nuxt` | `app/` | One shared Nuxt environment, one file at a time |
| `nuxt-isolated` | `app/` specs that call `vi.mock`, `mockNuxtImport` or `mockComponent` | Isolated, files in parallel. Sorted automatically |

- In the shared `nuxt` project, a spec must restore anything global it changes (fake timers, stubbed
  globals, the DOM) in `afterEach`, or the next file breaks without naming the cause.
- `blankMessages: true` empties the i18n messages before every `nuxt` spec, so a `t()` renders its
  key and a reworded string never fails a spec. A spec that needs copy merges its own messages.
- Helpers: [`vitest/utils/nuxt`](./src/vitest/utils/nuxt.ts) (`withSetup`, `serveEndpoint`,
  `slotStub`) and [`vitest/utils/nitro`](./src/vitest/utils/nitro.ts) (`stubNitro()` before the
  dynamic `import()` of a server file).
- `@nuxt/test-utils` is resolved from the app, not this package; the app installs it with
  `@vue/test-utils` and `happy-dom`.
- The test boot builds into `node_modules/.cache/nuxt-vitest`, never `.nuxt`, and runs with
  `JITI_MODULE_CACHE=0`. Both prevent failures that take down every `nx` command.

## Nx

[`nx/plugin.ts`](./src/nx/plugin.ts) is registered in the root [`nx.json`](../../nx.json) by path.
It gives every project with a `nuxt.config.ts` and a `package.json` a `nuxt-prepare` target, and
`nx.json`'s `targetDefaults` make every target that reads `.nuxt` depend on it. A new Nuxt project
needs nothing added by hand. A run outside Nx, such as a bare `vitest`, needs `.nuxt` to exist
already: `pnpm quick-start` and `pnpm worktree:prepare` generate it.

## Playwright

```ts
export default playwright.createConfig({ port, command, env });
```

- Chromium at 390, 768 and 1280 px. Tag a test `@desktop` (≥ 1024 px), `@mobile` (below) or
  `@any-width` (first width only, for `request`/`<head>`-only tests). Tests run fully parallel, on
  two workers locally and Playwright's default in CI.
- `locale` sets the browser's language, which is Chromium's `en-US` otherwise; a site that
  redirects on it passes its default.
- Specs import `test` from `@joinery/configs/playwright/utils/test`, never `@playwright/test`
  (lint enforces it). Any browser console output fails the test unless `allowedConsole` matches it;
  `page.goto` waits for hydration.
- The server preload calls `recordServerConsole()` from `@joinery/configs/playwright/setup/server`,
  and teardown fails the run on anything the server logged. An app with vendors calls
  `fakeVendors(...handlers)` from [`setup/vendors`](./src/playwright/setup/vendors.ts) instead,
  which also fails any request no MSW handler answers. A prerendered site calls
  `serveStatic({ dir, base, trailingSlash })` from [`setup/static`](./src/playwright/setup/static.ts),
  which serves the build as Cloudflare Pages does.
- Helpers: [`utils/a11y`](./src/playwright/utils/a11y.ts) (`axeViolations`, asserted with `toEqual([])`) and
  [`utils/i18n`](./src/playwright/utils/i18n.ts) (`readMessages`, `createT`, `rawKeysIn`).
- `@playwright/test` must stay a `catalog:` entry; a second resolved copy fails every spec.

## What the ESLint factories bundle

Every factory includes Prettier as a lint rule (100 columns, 4 spaces, double quotes), type-checked
`typescript-eslint` (not for Nuxt `.vue` files), `@nx/enforce-module-boundaries`, SonarJS, regexp
safety, and the house style rules: arrow functions, destructuring, `interface` over `type`,
helpers declared above use, no nested ternaries, no `await` in loops, array chains of at most
three methods, no nested `flatMap`, no `flatMap` used as a filter, no nested `Promise.all`,
sorted-with-comparator arrays, no `console`, no raw-HTML sinks, and `eslint-disable` must give a
reason. Vue configs add
`eslint-plugin-vue` and the `joinery/*` template rules. Nuxt configs add `joinery/no-plain-fetch`,
which bans `useFetch` and `useLazyFetch` in an app whose `nuxt.config.ts` turns on
`joinery.cachedFetch`, and `joinery/no-api-type-argument`, which bans a type argument on a fetch of
the app's own `/api/` route, since Nitro types the response from its handler. Specs get `@vitest/eslint-plugin` and must
assert behaviour, not call order or `wrapper.vm`.

[`lib/README.md`](./src/eslint/lib/README.md) has the file for each. Opt-in pieces a project appends
after its factory:

| Export | Does | Used by |
| --- | --- | --- |
| `eslint.layerBoundaries({ cores, kit })` | Enforces Nuxt layer directions, auto-imports included | `huella-legal`, `developer-portal`, `alba-tomico` |
| `eslint.routeMeta` | Every Nitro route has `defineRouteMeta` with `tags` and `summary` | `huella-legal` |
| `eslint.i18nKeys(localeGlob)` | Every static `t()` key exists | `huella-legal`, `developer-portal`, `alba-tomico`, `marina-roustan`, `portfolio` |
| `eslint.tailwind(entryPoint, bans?)` | `better-tailwindcss` rules, plus `no-restricted-classes` from `bans`: `roles` (palette steps), `typeValues`, `colourValues`, the app's own `restrict`, then `brackets` (any `-[…]` value and any `min-[…]`/`max-[…]` breakpoint) | Every app |
| `eslint.pureDomain` | No I/O, `process` or `adapters/` in `domain/` | `infrastructure/scripts` |

A rule for everyone goes in `lib/`; a rule for one flavour goes in its factory. The
`configs-new-rule` skill has the steps.
