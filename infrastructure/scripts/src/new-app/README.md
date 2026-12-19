# 🏗️ new-app

Scaffolds a Nuxt app under `apps/` with the
[`@joinery/nuxt`](../../../../packages/nuxt/README.md) block its kind needs, so
no feature is on without the app's config saying so. Every new Nuxt app starts here
([0047](../../../../docs/decisions/0047-shared-nuxt-baseline.md)).

```sh
pnpm new:app acme --kind=site --description="Acme, a website rebuild (Nuxt 4)" \
    --title="Acme" --url=https://acme.com
pnpm new:app acme-admin --kind=tool --description="internal admin for Acme"
```

It asks nothing, so an agent runs it the same way. It refuses a folder that already exists.

## Kinds

| Kind | For | `joinery:` block | Scope |
| --- | --- | --- | --- |
| `site` | A server-rendered public site, like huella-legal and alba-tomico | `env`, `seo` (AI crawlers blocked, sitemap), `errorHead`, `performance`, `security`, `serverErrors` | its own |
| `static` | A prerendered site, like portfolio and developer-portal | `seo` (sitemap), `head`, `errorHead`, `performance` | its own |
| `tool` | An internal app nobody indexes, like wp-editor | none, and no baseline dependency | `scope:internal` |

`site` and `static` also get `@nuxtjs/i18n` ahead of the baseline, since `head` and `errorHead` read
`$i18n`, plus an `error.vue` and an `en.json` with the `error.head` title.

## What it writes

- The app: `package.json`, the three wrapper configs, `nuxt.config.ts`, a README, the app shell and
  its spec, and for `site` and `static` the error page and its spec.
- A `scope:<name>` row in
  [`boundaries.ts`](../../../../packages/configs/src/eslint/lib/boundaries.ts).
- Then it runs `pnpm install` and `pnpm docs:map`.

Deploy, e2e and design are left to the app. A Netlify deploy is a `Deploy / <App>` workflow calling
[`shared-deploy-nuxt-site.yml`](../../../../.github/workflows/shared-deploy-nuxt-site.yml), as alba-tomico's does.

## Structure

```
main.ts              reads the flags, writes the app and the scope row, installs, re-renders
adapters/files.ts    the app folder and boundaries.ts
adapters/pnpm.ts     install and docs:map
domain/app.ts        argument checks, every file per kind, the scope row
```
