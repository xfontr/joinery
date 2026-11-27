---
issue: 545
status: draft
decision: proposed
---

# 🧭 Alba Tomico's discovery

## Context

Alba Tomico's portfolio is a Nuxt 3 app in its own repo, reading every photo from ImageKit. It moves
to `apps/alba-tomico` pixel for pixel. #545 bundles three spikes: the visual baseline and bug
inventory, the ImageKit content model, and hosting. This draft holds what the old source shows;
the parts that need the live site, the ImageKit account or a deploy are listed as open.

## Result so far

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

- Captures of every route and interaction at 390, 768 and 1280 px, which need the live URL.
- How to order the 200 unnumbered images and 39 unordered projects: renamed by the owner, or
  ordered some other way.
- Whether a dashboard upload fires `file.created` and whether the account's plan includes webhooks,
  which the docs don't say.
- The prerendered prototype on Netlify and Cloudflare Pages, which needs both deploys.
