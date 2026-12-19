---
issue: 636
status: implemented
decision: accepted
---

# 🧭 Production monitoring: uptime and link checks from Actions, Grafana only where there's traffic

## Context

Only Huella Legal reports to Grafana, through
[`@joinery/observability`](../../packages/observability/README.md): Faro in the browser,
OpenTelemetry from its Netlify functions. The other four deployed apps (Alba Tomico, Marina
Roustan, the portfolio and the developer portal) report nothing, so one of them could go down or
collect dead links with nobody told. E2E specs don't cover this: they run against local builds
with the vendors stubbed. Telemetry only reports from apps that send it, so an app that is down
sends nothing and Grafana stays quiet.

The question was whether to fix that by giving every app Grafana, or with something smaller.

## Result

Two scheduled workflows check production from outside, and Grafana stays where traffic is.

| Piece | What it does |
| --- | --- |
| [`production-urls`](../../.github/actions/production-urls/action.yml) | For each `.github/workflows/deploy-<app>.yml`, reads the URL of the latest successful GitHub deployment to environment `<app>`. Fails when a deploy workflow has none |
| [`monitor-uptime.yml`](../../.github/workflows/monitor-uptime.yml) | Hourly. Every production URL must answer 200 after redirects, with two retries, and render some visible text, so a blank page that answers 200 still fails. A failing app gets one open `incident` issue, assigned to the owner and closed by the next run that passes |
| [`monitor-links.yml`](../../.github/workflows/monitor-links.yml) | Weekly. Lists every page in each site's `/sitemap.xml` and runs lychee over the links on them, outbound ones included. A site without a sitemap gets its home page checked |

- **No hand-kept list.** The URLs come from the deployments that the deploy workflows already
  record, so a new app is watched from its first production deploy. A deploy workflow that records
  no deployment fails both monitors instead of going unwatched.
- **Grafana is for apps with real traffic.** Most apps get almost none, and for them knowing the
  site answers is enough. Huella Legal keeps its telemetry; another app gets
  `@joinery/observability` once it has the traffic to read anything from.
- **The links that rot are the ones we don't control.** Links between the repo's markdown files
  are already checked at `pre-push`, and a site's own links break only when we change it. What
  breaks over time is outbound: legislation, case law and government pages linked from WordPress
  articles. Those get fixed through
  [`@joinery/wp-editor`](../../apps/wp-editor/README.md).
- Sitemaps: Huella Legal, Alba Tomico, Marina Roustan and the portfolio serve one. The developer
  portal doesn't, so only its home page is link-checked.

## Options considered

| Option | Why not |
| --- | --- |
| `@joinery/observability` in every app | Telemetry only reports while requests arrive, so it can't say a site is down unless an alert fires on missing data. Faro sends each visitor's session to a third party, which on a client's EU site is a consent question to settle per site. All that setup buys little on sites with almost no traffic |
| Grafana Cloud Synthetic Monitoring | Does what `monitor-uptime.yml` does, with history and several probe locations. But it ties the checks to one vendor and its free-tier quota, and its list of checks lives in a dashboard, not the repo |
| A hand-kept list of production URLs | Production URLs are already scattered across deploy workflows and Netlify settings. A copy drifts, and the app it misses is exactly the one nobody remembers to watch |

## Consequences

- An app counts as monitored only if its deploy workflow is named `deploy-<app>.yml` and records a
  GitHub deployment to environment `<app>`. The shared Nuxt deploy does this, and so does a job
  with `environment:`. A deploy that does neither fails both monitors.
- **GitHub turns scheduled workflows off after 60 days without repo activity**, which in a quiet
  repo silences both monitors. A failed scheduled run emails whoever last edited its `cron` line.
- Lychee caches results for 7 days, and a 429 is not cached. Sites that block bots (403, 999) will
  show up on the first runs and go in `.lycheeignore`.
- Revisit when an app gets steady traffic: it then earns `@joinery/observability`, and its uptime
  alert can move to Grafana alongside its telemetry.

## Confirmation

| Claim | Check |
| --- | --- |
| Every deploy workflow has a production URL | `gh workflow run monitor-uptime.yml`, and the run's summary lists one row per `deploy-<app>.yml` |
| Every site answers | The same run passes |
| Links are checked page by page | `gh workflow run monitor-links.yml`, and the job's summary lists lychee's findings over every sitemap page |
