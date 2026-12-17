---
scope: "@joinery/alba-tomico"
commit: "12502eff"
---

# 🔎 Alba Tomico, the photographer's portfolio

## Context

Read from the snapshot at `12502eff`: the README and CLAUDE.md, `nuxt.config.ts`, `package.json`,
`playwright.config.ts`, `mocks/`, `e2e/server.ts` and `e2e/fakes.ts`, every non-spec file under
`app/`, `layers/design`, `layers/genres` and `layers/gallery`, and `i18n/locales/en.json`. Specs
were not read: they were judged only by their file names, to find what has none. ADRs were skipped
on the owner's budget. "Confirmed" means a `node -e` reproduction or a grep over the whole snapshot;
"Likely" means reasoned from the source without running it. Line numbers are as of the commit.
Already tracked and not repeated: #671 (arbitrary values such as `ease-[ease]`, `h-[calc(70vh-…)]` and
`[view-transition-name:invert-toggle]` in `GalleryScatter.vue`, `error.vue`, `InvertEffect.vue`). Score: 7/10 — a tidy, well-layered port with one real data-loss bug in the grid and some content-vendor knowledge leaking into the app.

## Bugs

| ID | Where | What goes wrong | Fix | Status |
| --- | --- | --- | --- | --- |
| B1 | `layers/gallery/app/utils/gridSlots.ts:16`, `gridSlots` | **Confirmed.** `PATTERN` is 300 cells with 183 filled. The loop stops at the last cell, so item 184 onward is never placed and vanishes from the grid. Reproduced: 250 items return 183 placed (`slots(250) → [300, 183]`). The grid is used by `travel`, which is a folder of loose photos with no project cap. | Repeat the pattern (`index % PATTERN.length`) or throw when items exceed the filled cells, so a longer folder fails the build instead of silently losing photos. Add a spec with more items than filled cells. | fixed #681 |
| B2 | `layers/genres/server/utils/scatterLayout.ts:70`, `scatterLayout` | **Likely.** `width / (photo.width / photo.height)` assumes ImageKit measured both sides. A photo with `width` or `height` 0 gives `NaN` or `Infinity`. The `vw()` helper then emits `NaNvw`, and Matter's engine can spread the NaN to every neighbouring body. `toPhoto` passes the numbers through unchecked. | Validate size in `layers/genres/server/mappers/photo.ts` (drop or throw on a non-positive side) so the layout only sees real aspect ratios. | fixed #681 |
| B3 | `layers/gallery/app/components/menu/Full.vue:9`, `<dialog aria-modal="true">` | **Likely.** The dialog is deliberately non-modal (an `open` attribute, no `showModal()`) and the page is made `inert` by hand. `aria-modal="true"` on a non-modal dialog is a mismatch some screen readers act on by hiding everything outside it, including the invert toggle in `#teleports`, which the dialog is meant to leave reachable. | Drop `aria-modal`, rely on `inert` on `#__nuxt` (already set at line 109), and check the toggle stays reachable. | fixed #681 |

## Duplication

| ID | Copies | Consolidate into | Status |
| --- | --- | --- | --- |
| D1 | The vendor env names are written five times: `layers/genres/nuxt.config.ts:3` (`joinery.env`), `mocks/server.ts:8-9` (sets `NUXT_CONTENT_VENDOR_BASE_URL` and `NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY`), `playwright.config.ts:9-10`, `e2e/server.ts` (reads `NUXT_CONTENT_VENDOR_BASE_URL`) and the README table. `apps/huella-legal` and `apps/testimonios` repeat the same shape with `NUXT_CONTENT_VENDOR_BASE_URL`. The `NUXT_CONTENT_VENDOR_*` prefix, and which option an ImageKit vendor needs, is `@joinery/content` knowledge held by the app. | A helper in `@joinery/content/nuxt` (or `@joinery/content/testing`) that returns the env names and sets the fake vendor, with `joinery.env` derived from the vendor config so the module declares its own required keys. Keeps the package free of any edit by the app, per `mocks-never-touch-package-code`. | open — needs a new helper in `@joinery/content`, the owner's call |
| D2 | `layers/gallery/app/composables/useScrollMotion.ts:22` (a `gsap.matchMedia` wrapper with a `calm` flag) and `app/plugins/lenis.client.ts:19` (Lenis on GSAP's ticker, `lagSmoothing(0)`, `lenis.on("scroll", ScrollTrigger.update)`) against `apps/portfolio/app/composables/useMotion.ts:32` and `apps/portfolio/app/plugins/smoothScroll.client.ts:22`. The Lenis wiring is the same five lines in both apps. | A shared Lenis-on-GSAP plugin and a motion wrapper in a package (for example `@joinery/nuxt`), or an accepted-duplicate note in an ADR. | wont-fix — #683 removed this app's motion, so only the portfolio has it |
| D3 | `layers/design/app/assets/main.css:124` repeats `button:not(:disabled) { cursor: pointer; }` and the `:focus-visible` base rule, which `apps/portfolio/app/assets/main.css:63` and `apps/developer-portal/layers/design/app/assets/main.css:58` also carry. | One base stylesheet in `@joinery/configs` or `@joinery/nuxt` that each app imports. | open — needs a shared base stylesheet, the owner's call |
| D4 | `nuxt.config.ts:82` `image.screens` (`xs: 390, phone: 481, …`), the `--breakpoint-*` tokens in `layers/design/app/assets/main.css`, and `SCATTER_BANDS` in `layers/genres/server/utils/scatterLayout.ts` (plus the per-band media queries in `GalleryScatter.vue`) restate the same breakpoints; the config only says so in a comment. | Derive `image.screens` from one exported breakpoint table in `layers/design` that the CSS, the config and the bands read. | wont-fix — Tailwind reads `@theme` from CSS, not from a TypeScript table, and the scatter bands are viewport sizes, not breakpoints |

## Quality

| ID | Where | Issue | Fix | Status |
| --- | --- | --- | --- | --- |
| Q1 | `layers/genres/app/composables/useLoadedPhotos.ts:34`, `watch` | **Likely.** The watcher re-runs `preload` for every photo each time `photos()` yields a new array. In `menu/Full.vue:87` the getter builds `Object.values(carousels.value).flat()` anew whenever `open` or `idle` flips, so each open and close re-creates an `Image` and calls `decode()` for every carousel photo (cache hits, but still a decode each). | Skip srcs already in `loaded`, or key the watcher on the list of `src` strings. | fixed #681 |
| Q2 | `layers/gallery/app/components/GalleryGrid.vue:~36`, linked covers | **Likely.** Photos in the non-linked branch switch to `loading="lazy"` past index 8; the linked cover `<GenresPhoto>` sets none, so every project cover loads eagerly, however many the genre has. | Give the linked branch the same `order > 8 ? "lazy" : "eager"` rule. | fixed #681 |
| Q3 | `layers/gallery/app/composables/useFilmstrip.ts:62`, `swipeSideways` | The code writes `lenis.options.gestureOrientation` directly and restores it from a closure. That is an undocumented mutation of a library's options object; a second caller or a Lenis upgrade breaks it unnoticed. | Check Lenis's docs for a supported way to change orientation at runtime (not verified here) before changing. | wont-fix — #683 deleted `useFilmstrip.ts` and Lenis with it |
| Q4 | `layers/genres/server/api/genres/[genre].get.ts:21` | **Likely.** `scatterStyles` runs five Matter simulations of 600 steps each, per request, with no server-side cache. It is cheap at prerender but recomputed on every runtime hit to `/api/genres/<scattered>` (for example the e2e server, or any host that runs the route live). | Wrap the handler in `defineCachedEventHandler`, keyed by genre, or precompute at prerender. | fixed #681 |
| Q5 | `layers/gallery/app/utils/carouselOffset.ts:7` | The parameter is `view` and the doc says "view names". `README.md` and `CLAUDE.md` retire "view" for "genre" or "backdrop", and `MENU_ITEMS` also holds `home`. | Rename to `item` and reword the comment. | fixed #681 |
| Q6 | `package.json` (`@nuxt/ui`), `layers/design/app/assets/main.css:2` | `@nuxt/ui` is imported and themed (the `--ui-*` roles, `app.config.ts`) but not one `U*` component is used; every control is raw Tailwind markup over `NuxtLink` and `<button>`. The owner's "Nuxt UI first" rule is not met, and the app ships Nuxt UI's CSS for tokens alone. CLAUDE.md's pixel-perfect rule is a fair reason for much of it, so treat this as a decision to record, not a defect. | Either use `UButton`/`ULink` where the port allows, or record in the README why Nuxt UI is only a token layer. | open |
| Q7 | `layers/gallery/app/components/GalleryGrid.vue` and `GalleryScatter.vue`, the title overlay | **Likely.** A project's title appears only on `hover` or `focus-visible`. On touch there is no hover, so a phone visitor at 390 px sees a grid of untitled covers. The link name stays readable to a screen reader, so this is visual only. | Raise as a design question for the owner; the port keeps the old site's behaviour. | wont-fix — the port is pixel-perfect and keeps the old site's hover-only titles; a change is the owner's call |
| Q8 | Untested: `layers/gallery/app/components/menu/Full.vue` (focus, `inert`, Escape, opener restore), `layers/gallery/app/plugins/stripPan.client.ts`, `layers/genres/app/providers/photo.ts` (no `photo.spec.ts`), `GalleryFilmstrip.vue`, and every page under `layers/gallery/app/pages/` (left to e2e by design). | `Full.vue` carries the most behaviour in the app, including B3, with no spec of its own. | Add a `Full.spec.ts` and a provider spec for the `sourceWidth` branch. | open |

## Order

Fix B1 first: it is silent data loss and the smallest change; the new spec also shows the file lacks
a case for long lists. B2 next, in the mapper, so the layout never sees a zero size. D1 is the
repo-wide item and pairs with the same pattern in huella-legal and testimonios, so land it once for
all three. Q1 and Q2 are one-line performance edits. D2 to D4 only pay off if a second app is already
touching the shared motion or base-CSS code. B3 and Q6 need a decision from the owner first.
