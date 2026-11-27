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
- Real folder, project and image counts, and whether ImageKit can call a deploy hook on upload,
  which need the account.
- The prerendered prototype on Netlify and Cloudflare Pages, which needs both deploys.
