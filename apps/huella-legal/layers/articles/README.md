# 📰 articles

The core layer: every content read goes through it.

Only the `articles` layer's server routes call `useContent`; every page reads those routes. The
routes map WordPress entries into view models, so neither the CMS URL nor raw HTML reaches the
browser. Listings, search suggestions and counts slice one cached index of every post (an hour in
production, five minutes in dev), so a new post can take a couple of hours plus the CDN's day to
list. The [module README](../../../../packages/content/src/nuxt/README.md) has the cache options.

## Search

`/publicaciones/`, `/buscar/` and the palette share one matcher, `toArticleListing`, over that
index.

| A post matches when | Source |
| --- | --- |
| Every word is in its title, excerpt, subject, tags or authors, ignoring accents and case | The index |
| WordPress's own search finds it, which reads the body too | Ids only, from `listPostsMatching`, cached per query like the index |

Hidden posts never reach the index, so totals and page counts are exact. Body matches follow
WordPress's own matching rules.

## The body pipeline

[`toArticleBody`](./server/mappers/articleBody.ts) turns a post's HTML into markup safe for `v-html`, server-side.
[0027](../../../../docs/decisions/0027-huella-legal-content-model.md) has the corpus behind each rule.

| Step | What it does |
| --- | --- |
| Class map | WordPress classes → `hl-note`, `hl-quote`, `hl-quote-short`, `hl-callout`, `hl-highlight`; `wp-block-table` kept. Everything else dropped |
| Sanitise | `rehype-sanitize`, GitHub schema, ids unprefixed |
| Notes | `#_ftnN` / `#_ftnrefN` links become `notes`; any other shape renders as written |
| Bibliography | Split off at the last *Bibliografía*, *Fuentes* or *Referencias* heading |
| TOC | Every `h2`/`h3` gets a unique id: WordPress's own, or an ASCII one |
| Images | Lazy, and `/wp-content/` URLs repointed at `content.vendor.baseURL` |
| Lead | Up to the first paragraph; the featured image goes after it |
