---
issue: 571
status: implemented
decision: accepted
---

# 🧭 Announcing client-side route changes: one line per app

## Context

When a visitor clicks a link in our Nuxt apps, the new page loads without a full reload, and a
screen reader announces nothing. Nuxt ships `<NuxtRouteAnnouncer />` to fix this, and no app used
it. It reads `document.title` after each navigation, so it only helps where every page has its own
title. The open question was how it reaches the apps: in each app, through something shared, or
in some apps only.

## Result

The announcer goes in each app's `app.vue`, beside the layout, in five apps. wp-editor opts out.

| App | Titles distinct? | Change |
| --- | --- | --- |
| alba-tomico | Yes, since #575 (`usePageSeo` on genre, project and contact; home is the site name) | `app/app.vue`: `<NuxtRouteAnnouncer />` |
| developer-portal | **No**: 17 of 21 pages set no title | `app/app.vue`, and `app/components/PageHeader.vue` sets the head title to its `title` prop at `tagPriority: "low"`, so the four pages that set their own title keep it |
| huella-legal | Yes | `app/app.vue` |
| marina-roustan | Yes | `app/app.vue` |
| portfolio | Yes | `app/app.vue` |
| wp-editor | No: every page is "WP Editor" | none. It's a single-user internal tool with `ssr: false` |

What the announcer does, read from Nuxt 4.7's `composables/route-announcer.js`: on unhead's
`dom:rendered` hook it compares `document.title` with what it last said, and if they differ it
fills a visually hidden `role="status"` `aria-live="polite"` span. A head change that leaves the
title alone, such as alba-tomico's `InvertEffect` body attribute, announces nothing. The region is
rendered on the client only, not in the prerendered HTML.

No app moves focus when the route changes, so nothing gets announced twice. The `tabindex="-1"` on
`<main>` in developer-portal and marina-roustan is a skip-link target only. One overlap is
possible: alba-tomico's full menu (`layers/gallery/app/components/menu/Full.vue`) returns focus to
its opener when it closes, and a menu link closes it while the page changes.

**Not yet verified:** what VoiceOver actually says, the alba-tomico menu overlap included. That
check is the owner's, on a real device.

## Options considered

| Option | Why not |
| --- | --- |
| A `@joinery/nuxt` feature | Its README rule: the module "changes how a site is built, served and indexed, never what it renders". The announcer is a rendered component, and per app it costs one line |
| Every app, wp-editor included | wp-editor would announce "WP Editor" on every page, which tells the reader nothing. Fixing that means titling a tool that has one user |
| Moving focus to the page's `<h1>` instead | It changes where keyboard users start on every page across five apps. The ticket asked for an announcement; focus handling is a bigger design call |

## Consequences

- A new app copies the line from the closest `app.vue`. `pnpm new:app` doesn't add it.
- A page only announces something meaningful if it has its own title. In developer-portal, a page
  without `PageHeader` falls back to the site name.
- Revisit if VoiceOver reads the title twice on first load, or if the alba-tomico menu's focus
  return talks over the announcement.

## Confirmation

| Claim | Check |
| --- | --- |
| Each app announces the new page's title after a client-side navigation | `pnpm exec playwright test -g "which page"` in each of the five apps, after its build |
| The spec fails without the announcer | Removing the line from `apps/portfolio/app/app.vue` and rebuilding makes the portfolio spec fail |
| developer-portal pages carry their header as the head title | The developer-portal spec expects "Coverage", a page that sets no title of its own |
