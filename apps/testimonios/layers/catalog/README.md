# 📚 catalog

The core layer: every content read goes through its server routes, which call `useContent` and map
WordPress entries into view models, so neither the CMS URL nor a WordPress shape reaches the
browser.

[`shared/resources.d.ts`](./shared/resources.d.ts) adds the site's own WordPress types to
`@joinery/content` (its [README](../../../../packages/content/README.md) has how).

| Route | Answers | From |
| --- | --- | --- |
| `/api/testimonios/:kind` | `TestimonioSummary[]`, A to Z by name | Every `entrevista` or `prologo`, one cached index per kind |
| `/api/testimonios/:kind/:slug` | `Testimonio`: text or PDF | One `entrevista` or `prologo` |
| `/api/obras`, `/api/obras/:slug` | `Libro` | `obra` |
| `/api/cartas` | `Carta[]`, newest first | Every `agradecimiento` |
| `/api/volumenes` | `Volumen[]` | The `volumen` taxonomy |
| `/api/pages/:slug` | `Pagina` | A WordPress page |

## Mapping

| Field | Rule |
| --- | --- |
| `name`, `honorific`, `role` | `toProtagonist` splits the title: leading `Sr.`, `Dra.`, `Excmo.` and the like are the honorific, a dash or a full stop after a whole word starts the role, and a name in capitals is title-cased |
| `body` | A body that is only a link to a PDF in `/wp-content/uploads/` is `{ format: "pdf", url }`. Any other is sanitised with `rehype-sanitize`'s GitHub schema, which drops every inline `style`, and its headings are demoted a level so the name is the only `<h1>` |
| `writtenOn` | The `Texto del dd/mm/yy` line, when the text has one |
| `volumes` | The entry's `volumen` terms; mapping a term to its volume page is the `libro-page` block's |

A letter is plain text, its quotation marks stripped since the page quotes it. `obra` and page
bodies are WordPress's HTML, unsanitised, for their page blocks to clear.
[`app/pages/interviews/[slug].vue`](./app/pages/interviews/%5Bslug%5D.vue) renders an interview or
prologue at its old permalink, bare until `testimonio-page` gives it a layout.
[`CatalogPicture`](./app/components/CatalogPicture.vue) renders any `Picture`, sized as the
[app README](../../README.md#images) sets out.
Lists page through WordPress at `MAX_PER_PAGE` (50), so the interview index is about 116 requests;
the index is cached an hour in production, five minutes in dev.
