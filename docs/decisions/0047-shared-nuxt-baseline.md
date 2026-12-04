---
issue: 604
status: to-implement
decision: accepted
---

# 🧭 A shared Nuxt baseline: one module package, opt-in features

## Context

Every Nuxt app was scaffolded by copying the last one.
[`website-rebuild.yaml`](../../data/workflows/templates/website-rebuild.yaml) makes `plan: copy` the
reuse default, and the diaries record alba taking marina's scaffold, huella's SEO and huella's
deploy workflow, plus a `cdn.ts` reuse that misfired (#566).
[0036](./0036-huella-legal-owns-its-design-system.md) asked for extraction only on evidence, and
[0041](./0041-personal-site-splits-from-developer-portal.md) turned down a shared package because it
needed a new type tag. That evidence now exists:

| Concern | Copies |
| --- | --- |
| `requiredEnv` module + spec | Byte-identical in alba, huella and marina; marina's is unused |
| Perf flags: `build:manifest` prefetch strip, `inlineStyles`, `prefetchOn: interaction` | Identical in huella, portfolio and developer-portal; alba and marina lack them |
| `deferHydration` + `replayClick` | Identical in huella and portfolio |
| `site`, robots + the AI-crawler list, sitemap, seo-utils, schema-org | Same shape ×4; the crawler list is identical in alba and huella |
| `<html lang>` + default OG image | A plugin in portfolio ≈ developer-portal, huella's layout, nothing in alba |
| `error.vue` head (noindex at `tagPriority: "high"`) | Identical logic ×4, markup per app |
| Security headers, 5xx `no-store`, handled-5xx log | huella only; alba runs on Netlify the same way and has none |

Two questions were open: how to share it (a layer, modules, or config factories), and how to stop a
shared package from collecting dead features, forcing features on apps that don't want them, or
turning into a misc drawer.

## Result

A new package, **`@joinery/nuxt-baseline`**, is **one Nuxt module** (`configKey: "joinery"`),
shaped like [`@joinery/content/nuxt`](../../packages/content/src/nuxt/module.ts). Each feature is
off until an app turns on its key. The scaffold supplies the defaults, not inheritance:

```ts
modules: ["@joinery/nuxt-baseline"],
joinery: { env: {}, seo: { aiCrawlers: "block", sitemap: true }, performance: true, hydration: true },
```

| Feature | Moves from | Day-one consumers |
| --- | --- | --- |
| `env` | [`huella-legal/modules/requiredEnv.ts`](https://github.com/xfontr/joinery/blob/b4d13d1/apps/huella-legal/modules/requiredEnv.ts) (+ spec); layer configs declare `joinery.env.<group>` instead of `requiredEnv.<group>` | alba, huella |
| `seo` | `site`/`robots`/`sitemap`/`schemaOrg` blocks: `huella-legal/nuxt.config.ts:121-153`, `alba-tomico/nuxt.config.ts:30-55`, `portfolio/nuxt.config.ts:113-131`, `developer-portal/nuxt.config.ts:70-83`. Installs `@nuxtjs/robots`, `nuxt-seo-utils`, and `@nuxtjs/sitemap`/`nuxt-schema-org` when asked | alba, huella, portfolio, developer-portal |
| `performance` | `huella-legal/nuxt.config.ts:30-63`, `portfolio/nuxt.config.ts:67-85`, `developer-portal/nuxt.config.ts:44-62` | huella, portfolio, developer-portal |
| `hydration` | `huella-legal/server/plugins/deferHydration.ts`, `app/plugins/replayClick.client.ts` (+ specs); portfolio's copies deleted | huella, portfolio |
| `head` | `lang` from i18n + default OG image: [`portfolio/app/plugins/siteHead.ts`](https://github.com/xfontr/joinery/blob/b4d13d1/apps/portfolio/app/plugins/siteHead.ts), developer-portal's copy, huella's `app/layouts/default.vue` | huella, portfolio, developer-portal |
| `errorHead` | Auto-imports `useErrorHead()` for the head in each `app/error.vue` | alba, huella, portfolio, developer-portal |
| `security` | `huella-legal/nuxt.config.ts:95-107` headers | huella, alba (gap closed) |
| `serverErrors` | `huella-legal/server/plugins/{cdn,errorLog}.ts` (+ specs) | huella, alba (gap closed) |

Line numbers are as of this report.

What stays outside:

- Per app: `stagingGate`, `rendering` and `keepServerPrefetch` (huella), and `/lab` stripping
  (marina). Each has one consumer.
- In the app config: `compatibilityDate`, `devServer.host`, the `vue-router/unplugin` import and the
  i18n block, because Nuxt reads them before any module runs.
- wp-editor turns nothing on.

Four guards hold the package to what it's for, each in a check that already runs:

| Guard | Rule | Check |
| --- | --- | --- |
| No dead features | A feature needs **≥2 apps** turning on its key. It lands with its second consumer and moves back into the app when it drops to one | `pnpm invariants:check` reads `joinery.<key>` in `apps/*/nuxt.config.ts` and `apps/*/layers/*/nuxt.config.ts` |
| No silent features | Nothing is on by default. `pnpm new:app --kind=site\|static\|tool` writes the `joinery:` block a kind needs, and CLAUDE.md sends every new Nuxt app through it | The scaffold's spec per kind |
| No misc drawer | The package changes how an app is **built, served and indexed**, never what it renders. No `.vue` files and no `app/`, `components/`, `composables/` or `utils/` dirs. Each feature is `src/features/<key>/module.ts` + spec, and adds its runtime files explicitly. Shared UI stays under 0036's rule | `invariants:check` package-shape contract |
| Apps only | New tag `type:nuxt-baseline`. Only `type:app` lists it; it may use `type:integration`, `type:observability` and `type:config` | `boundaries.ts` for imports; `invariants:check` fails a non-`apps/*` manifest that depends on it, because a `modules:` string is not an import |

The rest of the duplication goes to homes that already exist:

| Duplication | Change |
| --- | --- |
| `deploy-alba-tomico.yml` ≈ `deploy-huella-legal.yml` (~130 of 141 lines), two `netlify-ignore.sh` | One `workflow_call` workflow both call; one parametrised ignore script |
| i18n-blanking `vitest.setup.ts`, `e2e/{server,copy}.ts`, the MSW unhandled-frame rule | `@joinery/configs/vitest` and `@joinery/configs/playwright` |
| Tailwind palette, bracket and type-value bans in each `eslint.config.ts` | An option on `eslint.tailwind()` in `@joinery/configs` |

Design, motion (Lenis/GSAP, `siteReveal.js`) and `useRequiredFetch` stay per app until a third
consumer shares one contract.

## Options considered

| Option | Why not |
| --- | --- |
| One base **layer** every app `extends` ([Docus](https://github.com/nuxt-content/docus/tree/main/layer)'s shape) | Consumption is implicit, so a feature's users can't be counted, an app inherits what it doesn't need, and any `app/` file lands in every app. It also needs `main`, which `invariants:check` bans in `packages/*`, and an `extends` that huella's CLAUDE.md forbids |
| A layer whose logic lives in modules (Docus with switches) | Fixes per-feature switches, but keeps opt-out inheritance and the defu array concatenation across layers (`modules`, `robots.groups`, `routeRules`) |
| One package per concern (`@joinery/seo`, `@joinery/env`…) | 5–7 Nx projects of 20–80 lines that change together around `NUXT_SITE_ENV` and the site URL; [Nx](https://nx.dev/docs/kb/project-size) advises against splitting what changes together, and each app would still repeat the list |
| Subpath modules with a preset meta-module ([Nuxt SEO](https://nuxtseo.com/docs/nuxt-seo/getting-started/introduction)'s shape) | The same opt-in, behind N `modules:` entries instead of one key; Nuxt SEO's meta-module forwards no options |
| Config factories in `@joinery/configs` | Covers values only: `requiredEnv`, the plugins and the error head stay copied, and `type:config` is a leaf that would start shipping Nuxt runtime |

## Consequences

- A new site is one scaffold command, and closing a gap is turning on a key. The ≥2 rule ends
  speculative extraction and the "copy" reuse plan alike.
- Forecloses page code in the package: a shared component or composable that renders needs its own
  package under 0036.
- Revisit if most features end up enabled by every app and the scaffold's block grows longer than
  the duplication it replaced. Opt-out inheritance then wins.

Order, each step green before the next:

1. Scaffold the package with the `new-package` skill and add its tag row in
   [`boundaries.ts`](../../packages/configs/src/eslint/lib/boundaries.ts).
2. Port `env`, then `seo`, and migrate **huella** onto both before writing any other feature, since
   it proves third-party installs and merges.
3. Add the remaining features, and migrate the other apps one at a time.
4. Add the three invariant checks once the consumers exist, or the ≥2 rule fails its own first
   commit.
5. Then `pnpm new:app`, then the rows for `@joinery/configs` and `.github`.

Tripwires:

- **Defaults go under the app's values, never inline.** `@nuxt/kit` 4.6's `getOptions` merges
  `defu(inlineOptions, appConfig, defaults)`, so `installModule(name, ours)` would override the app.
  Write `nuxt.options.robots = defu(nuxt.options.robots, ours)`, then install.
- **Module order.** A feature that configures `@nuxtjs/i18n` or reads `site` has to run after them.
  Confirm it on huella, which also runs `@joinery/content/nuxt`.
- **Layer configs set `joinery.env`.** huella declares env groups in four layer configs
  (`articles`, `forms`, `comments`, `newsletter`), and defu merges them under the app's key.
- **Migration preserves behaviour.** The two alba gap closures are commits of their own, so a
  before/after diff shows only them.
- **Docs that move with it:**
  - [huella-legal/CLAUDE.md](../../apps/huella-legal/CLAUDE.md) and the `requiredEnv` rows in the
    three app READMEs.
  - The `copy` plans in `website-rebuild.yaml`.
  - `docs/FEATURES.md` via `pnpm docs:map`.

## Confirmation

| Claim | Check |
| --- | --- |
| No copies left | `git ls-files 'apps/*/modules/requiredEnv.ts' 'apps/*/server/plugins/deferHydration.ts'` prints nothing |
| Each feature has ≥2 consumers; only apps depend on the package; no `.vue` or `app/` in it | `pnpm invariants:check` |
| Packages can't import it | `pnpm check`, through `@nx/enforce-module-boundaries` |
| huella's headers survived the move | `pnpm exec nx test:e2e @joinery/huella-legal` passes `e2e/security.spec.ts` unchanged |
| robots and sitemap output unchanged | Each migrated app's built `robots.txt` and `sitemap.xml` diff empty against `master`, except alba's gap commits |
| A new app gets its kind's block | `pnpm new:app`'s spec, one case per kind |
