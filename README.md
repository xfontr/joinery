<h1 align="center">🪵 Joinery</h1>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/xfontr/joinery/master/docs/images/joinery-mark-dark.svg">
    <img src="https://raw.githubusercontent.com/xfontr/joinery/master/docs/images/joinery-mark-light.svg" alt="" width="120" height="120">
  </picture>
</p>

<p align="center"><em>Websites, the tools behind them, and every decision, written down.</em></p>

<p align="center">
  <a href="https://github.com/xfontr/joinery/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/xfontr/joinery/ci.yml?branch=master&label=CI" alt="CI"></a>
  <a href="https://sonarcloud.io/summary/new_code?id=xfontr_joinery"><img src="https://img.shields.io/sonar/quality_gate/xfontr_joinery?server=https%3A%2F%2Fsonarcloud.io&label=quality%20gate" alt="Quality gate"></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/xfontr/joinery"><img src="https://img.shields.io/ossf-scorecard/github.com/xfontr/joinery?label=openssf%20scorecard" alt="OpenSSF Scorecard"></a>
  <a href="https://github.com/xfontr/joinery/blob/master/LICENSE"><img src="https://img.shields.io/github/license/xfontr/joinery" alt="License"></a>
  <a href="https://xifre.dev/portal/"><img src="https://img.shields.io/badge/docs-developer%20portal-f08a5d" alt="Developer portal"></a>
</p>

<p align="center">
  <strong>English</strong> · <a href="https://github.com/xfontr/joinery/blob/master/README.es.md">Español</a>
</p>

A pnpm + Nx monorepo by Xifré Font: Nuxt websites for small publications and practices, the
shared packages they build on, and the tooling that keeps them consistent. The
[developer portal](https://xifre.dev/portal/) is the readable way in.

| Worth reading first | Why |
| --- | --- |
| [`apps/huella-legal`](./apps/huella-legal/README.md) | The main product: a Nuxt 4 rebuild of a WordPress law magazine |
| [`@joinery/configs`](./packages/configs/README.md) | Shared presets and the in-house ESLint rules every project runs |
| [Boundaries](./docs/concepts/boundaries.md) | How projects may depend on each other, enforced at lint time |
| [0028](./docs/decisions/0028-huella-legal-urls-and-cutover.md), [0033](./docs/decisions/0033-huella-legal-hybrid-prerender.md) | Two decisions: keeping old URLs working, and what gets prerendered |

## Workspace layout

<!-- docs:map:layout -->
```
packages/
    configs/          @joinery/configs — shared ESLint, Vitest, Playwright and tsconfig presets, and an Nx plugin
    content/          @joinery/content — CMS entries, taxonomies and galleries + a Nuxt module
    forms/            @joinery/forms — turnstile, honeypot and resend for nuxt forms, as a nuxt layer
    i18n/             @joinery/i18n — translations core + a Nuxt module
    nuxt/             @joinery/nuxt — Opt-in Nuxt features the sites share: env checks, SEO, headers, performance, hydration
    observability/    @joinery/observability — Grafana Faro in the browser, OpenTelemetry on the server
apps/
    alba-tomico/      @joinery/alba-tomico — Alba Tomico, a photographer's portfolio port (Nuxt 4)
    developer-portal/ @joinery/developer-portal — the repository's developer portal over its docs, projects, architecture, workflows and engineering health
    huella-legal/     @joinery/huella-legal — Huella Legal, an open law magazine written by its community (Nuxt 4)
    marina-roustan/   @joinery/marina-roustan — Marina Roustan, a website rebuild (Nuxt 4)
    portfolio/        @joinery/portfolio — Xifré Font's personal site: the method, the work and the project maps
    testimonios/      @joinery/testimonios — Testimonios para la Historia, a website rebuild (Nuxt 4)
    wp-editor/        @joinery/wp-editor — local-only review-and-apply tool for bulk edits to WordPress posts and pages
infrastructure/
    scripts/          @joinery/scripts — repo-local dev tooling, one folder per script
    translations/     @joinery/translations — TMS serving the locale files over HTTP
    vscode/           @joinery/vscode — vs code panel over the workflow scripts
```
<!-- /docs:map:layout -->

`packages/*` is shared code and the only thing `nx release` versions. `apps/*` are the products.
`infrastructure/*` is everything else: services apps call over the network, and repo tooling.

| Looking for | Go to |
| --- | --- |
| Anything about one project | Its own `README.md` |
| Every command, hook, workflow and skill | [`docs/FEATURES.md`](./docs/FEATURES.md) |
| Cross-project concepts and how-tos | [`docs/concepts/`](./docs/concepts/README.md), [`docs/guides/`](./docs/guides/README.md) — start with the [first hour](./docs/guides/first-hour.md) |
| How projects may depend on each other | [`docs/concepts/boundaries.md`](./docs/concepts/boundaries.md) |
| Why something is the way it is | [`docs/decisions/`](./docs/decisions/README.md) |
| How `release.yml` cuts a version | [`docs/concepts/versioning.md`](./docs/concepts/versioning.md) |
| Known problems per project | [`docs/audits/`](./docs/audits/README.md) |
| Files the tooling reads and writes | [`data/`](./data/README.md) |

## Getting started

Requires the Node version in `.nvmrc` and pnpm (version pinned via `packageManager` in
`package.json`).

```sh
pnpm install
pnpm quick-start                        # hooks, .env files, workspace coverage and developer-portal snapshot
pnpm dev                                # pick a project to start
```

Skip `pnpm quick-start` and the [git hooks](./CONTRIBUTING.md#git-conventions) never install:
lifecycle scripts are banned here, so Husky can't install itself.
[`change-lifecycle.md`](./docs/guides/change-lifecycle.md) has what `commit-msg`, `pre-commit`,
`pre-push`, `post-checkout` and `post-merge` do.

`lint`, `typecheck`, `test` and `build` run on **affected** projects only (changed since `master`),
like CI. For everything, `pnpm exec nx run-many -t <target>`.
[`docs/FEATURES.md`](./docs/FEATURES.md) lists every other command. They size themselves to your
machine and run one at a time across worktrees; `JOINERY_CHECKS_GB` in the root `.env`
[gives them more or less memory](./packages/configs/README.md#how-much-of-the-machine-a-check-takes).

| Command | What it does |
| --- | --- |
| `pnpm quick-start` | Install Git hooks, create `.env` files, collect coverage, refresh the portal's snapshot |
| `pnpm dev` | Pick a project and start it (`pnpm dev <name>` skips the picker). Installs first on a fresh clone |
| `pnpm lint` | Lint affected projects |
| `pnpm typecheck` | Typecheck affected projects |
| `pnpm test` | Test affected projects |
| `pnpm check` | Lint, typecheck and test affected projects, failures inline, then `docs:map --check` and `invariants:check` |
| `pnpm test:coverage` | The **whole workspace** with coverage, merged into [`coverage/index.html`](./infrastructure/scripts/src/coverage-report/README.md) |
| `pnpm build` | Build affected projects |
| `pnpm graph` | Open the Nx project graph |
| `pnpm docs:map` | Re-render [`docs/FEATURES.md`](./docs/FEATURES.md) and the generated tables; `--check` asserts they are current |
| `pnpm new:app` | Scaffold a Nuxt app of a kind (`site`, `static`, `tool`); [its README](./infrastructure/scripts/src/new-app/README.md) has the flags |
| `pnpm release:dry` | Preview a release (versioning + changelogs) |

## Support and contributing

[Report a bug or request a feature](https://github.com/xfontr/joinery/issues/new/choose) ·
[Contributing guide](./CONTRIBUTING.md) · [Code of conduct](./CODE_OF_CONDUCT.md) ·
[Security policy](./SECURITY.md)

Joinery is [ISC licensed](./LICENSE).
