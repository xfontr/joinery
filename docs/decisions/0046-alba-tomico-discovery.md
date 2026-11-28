---
issue: 545
status: draft
decision: proposed
---

# 🧭 Alba Tomico's discovery

## Context

Alba Tomico's portfolio is a Nuxt 3 app in its own repo, reading every photo from ImageKit. It moves
to `apps/alba-tomico` pixel for pixel. #545 bundles three spikes: the visual baseline and bug
inventory, the ImageKit content model, and hosting. The first two are answered from the old
source, the live site and a read-only listing of the account; hosting is still open.

## Result so far

### Visual baseline

Captured from `https://albatomico.com/` with Playwright Chromium on 2026-11-28 as
`<route>-<width>.png`: routes full-page at 390, 768 and 1280 px, interactions as viewport captures.
The 57 files come to 67 MB, so they stay out of git; the test harness captures its own baseline.

| Capture | Widths | Shows |
| --- | --- | --- |
| `home`, `contact`, `work`, `editorial`, `travel`, `still-life` | All three | Each route as loaded |
| `work-gabriela`, `editorial-temitope` | All three | One project per grid |
| `*-scrolled` | All three | The project gallery halfway along, sideways from 500 px |
| `home-menu`, `work-menu` | All three | The menu opened from the landing and from a grid |
| `home-invert`, `work-invert` | All three | The invert toggle on |
| `editorial-reveal` | All three | Scrolled 1.5 screens, after the reveal fires |
| `home-mousemove-1..3` | 1280 | The landing photo changing on three mouse moves |
| `menu-hover-work-1..3`, `menu-hover-editorial-1..3` | 1280 | The hover carousel's frames |
| `travel-zoom-before`, `travel-zoom` | 1280 | An image before and during the hover zoom |
| `keyboard-focus` | 1280 | Focus after six presses of Tab |

`editorial` and `still-life` are one draw of a random layout, so a pixel diff against them fails
every run. No route logged a console error or warning, a failed request, a 4xx or a broken image.

| Bug | How to reproduce |
| --- | --- |
| `/editorial` and `/still-life` shift every card a few seconds after load, CLS 0.68–0.81 on 5 of 6 loads | Load `/editorial` at any width and wait 3 s: the cards jump from the grid to the scatter |
| The scatter outgrows the height it reserves: the last photo sits flush on the page's bottom edge, the first can start above it, and the page length changes per load | `/still-life` at 1280 measured 6,497 px on one load and 8,098 px on the next; `/editorial` at 1280 put its first card at −18 px, under the header |
| Project galleries shift as each photo loads, CLS 0.65 at 390 and 0.36 at 1280 on `/work/gabriela` | Hard-reload `/work/gabriela` with the cache disabled and watch each photo push the next one along |
| From 500 px the project gallery scrolls sideways with its scrollbar hidden, and neither the mouse wheel nor the arrow keys move it | Open `/work/gabriela` at 1280, wheel down over the photos: `scrollLeft` stays 0 |
| Opening the menu leaves focus on the button behind the overlay, so Tab walks the hidden page | On `/work`, Tab to `[ Menu ]`, press Enter, then Tab: focus goes to ⚡️, then GABRIELA, L&M, all under the menu |
| Escape doesn't close the menu | Open the menu and press Escape: it stays open |
| The hover carousel has no keyboard equivalent | Open the menu and focus `Editorial`: no photos appear, as they do on hover |
| The menu button has no `aria-expanded`, and the invert toggle's only name is the ⚡️ emoji, with no pressed state | Tab to either with a screen reader on |
| Every route has an empty `<title>`, so the browser tab shows the URL | Open any route and look at the tab |
| `[ Alba Tomico ]` all but vanishes over a light photo, since the header uses `mix-blend-mode: difference` | Open `/work/gabriela` at 1280: the centre link is grey on a light grey wall |

### ImageKit content model

The old site lists files with `imagekit`'s `listFiles` on every server render
(`plugins/02-fetch.server.ts`), retrying three times before a 500.

| ImageKit | Old field | Domain field |
| --- | --- | --- |
| Folder `home`, `contact`, `still-life`, `travel` | Static view, a flat image list | A view with images |
| Folder `work`, `editorial`, each with one subfolder per project | Dynamic view, entries with images | A view with projects, each with images |
| Folder or file name's leading number | `index`, the sort order | `order` |
| Tag `front` | `front` | `featured` |
| `customMetadata.en` / `.es` | `alt`, falling back to `en`, then to the copy's default alt | `alt` per locale |
| File URL | `src` | `src`, through ImageKit transforms |
| None | `naturalWidth/Height`, probed in the browser | `width` and `height` from the file object |

`@joinery/content` has no gallery shape yet: a view with images and a project with images is the
gap the vendor closes.

The account, listed read-only on 2026-11-28, holds 57 folders and 420 files, all images (417 JPEG,
2 PNG, 1 WebP) and all inside the six views:

| View | Projects | Images | `front` | No leading number |
| --- | --- | --- | --- | --- |
| `home` | — | 8 | 0 | 8 |
| `contact` | — | 1 | 0 | 1 |
| `still-life` | — | 14 | 0 | 14 |
| `travel` | — | 56 | 0 | 2 |
| `work` | 38 | 233 | 38 | 87 |
| `editorial` | 13 | 108 | 13 | 88 |
| **Total** | **51** | **420** | **51** | **200** |

- **Size:** every file object carries `width` and `height`, so the browser probe can go.
- **`front`:** exactly one per project and none elsewhere. 40 of the 51 are also named `PORTADA…`;
  3 `PORTADA` files have no tag. The tag is the source, not the name.
- **Alt text:** no file has `customMetadata`, and the account defines no custom metadata fields,
  so every image renders the copy's default alt in both locales.
- **Projects:** none nest deeper than one level.

The old sort is `Number(name.split("-")[0]) || -1`, ascending, so these break it:

| Naming | Count | Effect |
| --- | --- | --- |
| Image with no leading number, such as `_E7A3865` or `PORTADA_E7A3859` | 200 of 420 | Sorts at -1, in whatever order `listFiles` returns |
| Projects whose images are all unnumbered | 39 of 51 (27 `work`, 12 `editorial`) | The project has no order at all |
| Projects mixing numbered and unnumbered images | 3, all `work` | The unnumbered ones jump to the front |
| All-zero names `00` (`work/28-MARTINA`) and `000` (`travel`) | 2 | `0` is falsy, so they sort at -1 |
| Film-scan names such as `2501 - 2023.06.08 - … Kodak Gold 200-11.jpg` | 15 | The number is a roll, not an order, and the URL's `%20` hides it anyway, so it sorts at -1 |
| Duplicate project numbers in `work`: 2, 3, 6 and 8 (three folders on 8) | 9 folders | Ties fall back to API order |
| Duplicate image numbers in `travel`: 9 and 11 | 4 files | Same |
| `08 - CLOSET BARCELONA` | 1 folder | Sorts fine, but its display name keeps a leading space |

The 200 include the all-zero and film-scan rows. Leading zeros themselves, such as `01-GABRIELA`,
parse fine.

**Order keeps the old rule, without its bugs.** A folder or file sorts by the integer its name
starts with, ascending; one with no leading integer sorts first. Ties and unnumbered files keep
`listFiles`' order, since `Array.prototype.sort` is stable. `00` parses as 0 rather than falling
through as falsy, and the display name is trimmed. No file is renamed.

ImageKit can call a webhook on upload. An endpoint is set per account under the dashboard's
Developer options, subscribed to chosen events, and receives a signed JSON body
([webhooks](https://imagekit.io/docs/webhooks)). The events a rebuild needs are all documented
([DAM events](https://imagekit.io/docs/dam/overview)):

| Event | Fires when |
| --- | --- |
| `file.created` | A file is uploaded to the media library |
| `file.updated` | A file is updated; the docs don't say whether tags or custom metadata count |
| `file.deleted` | A file is deleted |
| `folder.created`, `folder.updated`, `folder.deleted` | A folder changes; a folder move is a delete plus a create |

The body and headers can't be customised, so the endpoint is either a deploy hook that takes any
POST or a small function that checks the signature first.

### Bugs found in the code

| Bug | Where | Proposed |
| --- | --- | --- |
| The ImageKit private key is under `runtimeConfig.public`, so it ships to every browser | `nuxt.config.ts` | Fix. Server-only key, and rotate it at cutover |
| Every page render lists the whole account, 2 + N calls | `plugins/02-fetch.server.ts` | Fix. Prerender, rebuilt on upload |
| Image dimensions are probed in the browser | `types/Image.ts` | Fix. Read them from ImageKit |
| The scatter layout runs a Matter.js simulation at random in the browser | `utils` | Fix. Deterministic on the server, per #545's map |
| The error page fires a fake `error` event after 1 s, and the reload cap resets on each reload, so a broken page reloads forever | `error.vue`, `plugins/03-errors.client.ts` | Fix. A retry button, as #544 built |

## Open

- Whether a dashboard upload fires `file.created` and whether the account's plan includes webhooks,
  which the docs don't say.
- The prerendered prototype on Netlify and Cloudflare Pages, which needs both deploys.
