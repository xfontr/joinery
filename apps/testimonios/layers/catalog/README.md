# 📚 catalog

The core layer: every content read goes through its server routes, which call `useContent` and map
WordPress entries into view models, so neither the CMS URL nor a WordPress shape reaches the
browser.

[`shared/resources.d.ts`](./shared/resources.d.ts) adds the site's own WordPress types to
`@joinery/content` (its [README](../../../../packages/content/README.md) has how).

| Route | Answers | From |
| --- | --- | --- |
| `/api/testimonios/:kind` | `TestimonioSummary[]`, A to Z by name | Every `entrevista` or `prologo`, one cached index per kind |
| `/api/testimonios/:kind/:slug` | `Testimonio`: text or PDF, its neighbours A to Z, and the volume page it is listed on with 24 of the others there | One `entrevista` or `prologo`, both indexes and the volume pages |
| `/api/obras`, `/api/obras/:slug` | `Libro` | `obra` |
| `/api/libros` | `Libro[]` without protagonists: the volumes in `VOLUME_PAGES` order, then the `obra`s that copy none | Every WordPress page and `obra` |
| `/api/volumenes/:slug` | `Libro` with its protagonists | A volume's WordPress page, and both indexes filtered by its terms |
| `/api/cartas` | `Carta[]`, newest first | Every `agradecimiento` |
| `/api/volumenes` | `Volumen[]` | The `volumen` taxonomy |
| `/api/pages/:slug` | `Pagina` | A WordPress page |

[`shared/constants.ts`](./shared/constants.ts) holds `PORTRAIT_FRAME` and `COVER_FRAME`, the one
width each picture is cut for, and assigns the pages: `STANDARD_PAGES` go on the
standard layout and `VOLUME_PAGES` maps each volume page to the terms whose interviews it lists.
`VOLUME_FIELDS` gives each volume page its field, an editorial call WordPress holds no data for;
the books pages group by it, and a volume left out of it shows no field.
The term slugs were read off the live breadcrumbs; the COVID volume's own term only shows once #680
exposes the taxonomy, so its page lists no protagonists until then.

## Mapping

| Field | Rule |
| --- | --- |
| `name`, `honorific`, `role` | `toProtagonist` splits the title: leading `Sr.`, `Dra.`, `Excmo.` and the like are the honorific, a dash or a full stop after a whole word starts the role, and a name in capitals is title-cased |
| `body` | A body that is only a link to a PDF in `/wp-content/uploads/` is `{ format: "pdf", url }`. Any other is sanitised with `rehype-sanitize`'s GitHub schema, which drops every inline `style`, and its headings are demoted a level so the name is the only `<h1>` |
| `writtenOn` | The `Texto del dd/mm/yy` line, when the text has one |
| `publishedAt` | WordPress's publication date, which the structured data dates a text by |
| `volumes` | The entry's `volumen` terms, each with its volume page's `path` when `VOLUME_PAGES` has one |
| `field` | A volume page's entry in `VOLUME_FIELDS` |
| `title`, `series`, `number` | A book's `TH, VOL. 3. …` or `PC, VOL. 8. …` split; a volume page without one is a Testimonios tome |
| `html` of a book or page | Sanitised as an interview's. An `obra` loses its `[maxbutton]` shortcodes; a volume page keeps only its Elementor text-editor widgets, since the posts widget under them is what `protagonists` replaces, and takes its cover from the first image widget |

A letter is plain text, its quotation marks stripped since the page quotes it.
[`CatalogPicture`](./app/components/CatalogPicture.vue) renders any `Picture`, sized as the
[app README](../../README.md#images) sets out.
Lists page through WordPress at `MAX_PER_PAGE` (50), so the interview index is about 116 requests;
the index is cached an hour in production, five minutes in dev.
