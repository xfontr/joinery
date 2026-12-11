---
issue: 675
status: to-implement
decision: accepted
---

# 🧭 Testimonios para la Historia's discovery

## Context

The Testimonios rebuild moves a WordPress site built with Elementor to a Nuxt app that keeps
WordPress as its CMS. Before the build blocks are filed, #675 asks what the live site holds, what
each URL becomes, which surfaces stay, which provider replaces each integration, and how a
prerendered site of this size behaves on the host. The owner had already settled the host
(Cloudflare Pages, as marina-roustan), full prerendering (content changes every three to six
months), Spain as the readers' region, and images staying on the WordPress host.

The four content types that hold nearly every page, `entrevista`, `obra`, `prologo` and
`agradecimiento`, and the `volumen` taxonomy are hidden from REST until the owner adds #680's
snippet. This audit is therefore taken from the Yoast sitemaps and the public HTML, and the build
reads those types from a mock until #680 lands.

## Result

The live site was probed on 11 Dec 2026, read-only: the 12 Yoast sitemaps, every `obra`, `prologo`,
`agradecimiento` and `post` single, the 36 volume pages, the six navigation pages and a crawl of
2,570 of the 5,793 interviews: the first 1,443 in sitemap order, then a random 1,127 of the rest. REST counts
for core types are from #675's handover (8 Dec). The recordings stay out of the repo.

**Content.** The sitemaps list 6,111 URLs, none `noindex`. Every one fetched answered 200 except the
post noted below.

| Type | Count | Source today | Body |
| --- | --- | --- | --- |
| `entrevista` | 5,793 | Hidden from REST | Median 1,156 words. **44% of the random sample is only a link to a PDF in `/wp-content/uploads/`**, and none of the oldest 1,443: about 1,900 interviews have no text to render. 10 are prologues filed as interviews |
| `prologo` | 78 | Hidden | Median 540 words; 68 carry the volume as a label above the title |
| `agradecimiento` | 116 | Hidden | Median 31 words, a dated quote from a public figure; 17 have an image |
| `obra` | 48 | Hidden | 29 copy a volume page's text; 19 are other titles (novels and essays by Àngel Font). Median 340 words |
| Taxonomy `volumen` | About 40 terms | Hidden; `/volumen/<term>/` answers **500** | Its slugs differ from the volume pages' (`especialitats-mediques-de-barcelona-1a-part` vs `/especialitats-mediques-i/`). `destacada` and `proleg` are flags, not volumes |
| `page` | 45 | REST | All Elementor: 36 volume pages, 6 navigation pages, `test` and two `elementor-pagina-*` drafts |
| `post` | 30 | REST | All in category `obra`, at `/obra/<slug>/`, so the `obra` entry of the same slug shadows 29; the 30th 404s |
| Media | 9,234 | REST | 6,115 in the sitemaps, 2016 and 2019–20 the bulk |

| Design need | Source found | Filled in |
| --- | --- | --- |
| Name | The title, with an honorific (`Sr.`, `Dra.`, `Excmo.`) in 87% and in capitals in 35%; some name two or more people | App mapper: honorific split off, capitals title-cased |
| Role | After a dash in the title in 5% only; the label above the title is the name again, a photo credit or a company | Dropped from the index for most; the lab's roles were written by hand |
| Volume label | The label above the title on 98% (`PC, 12è VOLUM. Fundacions`) | A custom field; its key is known only after #680 |
| Volume of an interview | Breadcrumb term on every interview; the volume pages list 5,784 of 5,793, 269 of them on two volumes | `volumen` terms, plus a term-to-page map in the app |
| Portrait | Featured image on 100%, alt on 86% | `Entry.image`, from the WP host |
| Date | `Texto del dd/mm/yyyy` in 9% of the random sample | Parsed from the body when present; else none |
| Photographer | `Fotografía:` in 4% | Left in the body |
| Description | Yoast description on 56% of the random sample and all of the oldest 1,443 | `Entry.seo` |
| Body as a PDF | The single upload link of a PDF-only interview | A "Leer el testimonio (PDF)" variant of the page |
| Protagonist count, book count | Nothing: 5,793 interviews, 36 volumes and 19 other titles against the lab's "10.000" and "52" | Copy, confirmed by the owner |

Body hazards for the sanitiser, in the random sample: `style=` on 98%, `<h1>` used as a subheading
in 9% (58% of the oldest 1,443), soft hyphens in 19%, bare `<sup>` in 3%, an unrendered `[expand]`
shortcode in 4 interviews, and `[maxbutton]` in 19 `obra` entries. No
body holds `<script>`, `<iframe>`, `<table>`, an image or Elementor markup. One volume page links
to an interview that answers 404, and another holds a link pasted three times into one `href`.

**URLs.** Every permalink sits at the root on `www`, ends in a slash, and the apex and `http` 301
to it.

| Old path | Count | New | How |
| --- | --- | --- | --- |
| `/entrevista/<slug>/`, `/prologo/<slug>/` | 5,871 | Same | `testimonio-page` |
| `/<volume>/` | 36 | Same | `libro-page` |
| `/obra/<slug>/` copying a volume | 29 | `/<volume>/` | 301, one rule each |
| `/obra/<slug>/`, the other titles | 19 | Same | `libro-page` |
| `/obra/biografies-emprenedores-1/`, the post that 404s | 1 | `/biografies-emprenedores-1/` | 301 |
| `/`, `/aviso-legal/`, `/contacto/`, `/nuestros-protagonistas/`, `/prologos/`, `/reconocimientos/` | 6 | Same | Home, standard page, custom pages |
| `/agradecimiento/<slug>/` | 116 | `/reconocimientos/#<slug>` | 301, one splat rule |
| `/reconocimientos/<n>/` | 5 | `/reconocimientos/` | 301 |
| `/volumen/<term>/` | About 40 | `/<volume>/` | 301 per term, from the map above |
| `/test/` (a copy of a volume page), `/elementor-pagina-30407/` (a draft of a published one) | 2 | That volume page | 301 |
| `/elementor-pagina-30883/`, a draft of an unpublished volume | 1 | Dropped | 404 |
| `/category/obra/` | 1 | `/` | 301 |
| `/?s=<q>` | — | `/` | None: a static host ignores the query and serves the home page |
| `/feed/`, `/sitemap_index.xml`, `/*-sitemap*.xml` | 14 | `/sitemap.xml`, `/feed/` dropped | 301 |
| `/wp-content/uploads/**`, `/wp-admin/**`, `/wp-login.php`, `/wp-json/**` | — | The WP host after cutover | 301 |
| The Redirection plugin's own rules | ? | As each says | Behind login; the export is #680's last box |

**Features.** The navigation is Inicio, Nuestros protagonistas, Prólogos, Reconocimientos and
Contacto, with Instagram, LinkedIn, X and YouTube in the header. The approved lab A is one long home
page; everything else needs a layout of its own.

| Surface | Call | Block |
| --- | --- | --- |
| Home: hero of faces, letter, figures, quotes, collection, A–Z index, letters, founder, contact | Replace with lab A | `home-page` |
| Interview and prologue singles, with prev/next and "Textos destacados" (the `destacada` flag) | Keep, with a PDF variant; destacados dropped | `testimonio-page` (page-template) |
| Volume pages and the 19 other titles | Keep, one layout | `libro-page` (page-template) |
| Nuestros protagonistas: founder text and a photo gallery | Replace with the full A–Z index of lab A, founder band kept | `protagonistas-page` (custom-page) |
| Prólogos listing | Keep | `prologos-page` (custom-page) |
| Reconocimientos, six paginated pages, and the letter singles | Replace with one page of every letter | `reconocimientos-page` (custom-page) |
| Contacto: form, address, phone, email | Keep | `contacto-page` (custom-page), `contact-form` |
| Aviso legal | Keep | `standard-page` (page-template) |
| Header, footer, social links | Keep | `navigation-shell` |
| WordPress search, volume archives, category archive, feeds | Drop, per the URL table | `legacy-redirects` |
| Cookie notice | Drop | — |

**Forms, integrations and providers.** Plugins (from `/wp-json/` namespaces, #675's handover):
Elementor and Elementor Pro, Yoast, Redirection, CookieLawInfo (`wt-cli`), LiteSpeed Cache and Code
Snippets. No page loads a script from another host.

| Concern | Live today | Decided |
| --- | --- | --- |
| Contact form | Elementor Pro: name, email (required), message; no captcha, no consent box | A Pages Function sending through **Resend** to `direccio@testimoniosparalahistoria.com`, copying `apps/marina-roustan/layers/contact` and `layers/forms` |
| Captcha | None | **Turnstile** and a honeypot, from `layers/forms` |
| Newsletter | None | Dropped |
| Analytics | None | Dropped |
| Comments | None (0 in REST) | Dropped |
| Cookie banner | CookieLawInfo, stating only essential cookies are used | Dropped: nothing non-essential is set |
| Search | WordPress `?s=` | Dropped; the A–Z index filters by name |
| Redirects | Redirection plugin | `public/_redirects`, as marina-roustan |

**Hosting.** The Pages project `testimonios` was created and two deploys measured from Madrid
(Cloudflare `colo=MAD`), with `curl` and a fresh connection per request.

| Deploy | Files | Upload | Request | Cold (first after deploy) | Warm |
| --- | --- | --- | --- | --- | --- |
| A static dummy of all 6,111 sitemap URLs, 237 MB, plus one Function (`prototype` branch) | 6,084 | 45 s, 58 s in all | 40 interview pages | Median 394 ms, p90 498 ms; 296 ms after TLS | Median 193 ms, p90 279 ms; 102 ms after TLS |
| The same | | | `/api/ping`, the Function | 255 ms; 98 ms after TLS | 226–265 ms |
| The live site, for comparison | | | Same 40 pages, LiteSpeed-cached | Median 236 ms | Median 238 ms |
| The live site | | | Pages LiteSpeed hadn't cached | 1.7–3.4 s | — |

The app is wired as marina-roustan in this change:

| # | File | Change |
| --- | --- | --- |
| 1 | `.github/workflows/deploy-testimonios.yml` (new) | marina-roustan's deploy: previews on `pr-<n>`, production from `master`, `baseline` for Lighthouse, with `NUXT_CONTENT_VENDOR_BASE_URL` |
| 2 | `apps/testimonios/deploy-ignore.sh` (new) | marina-roustan's, plus `packages/content` and `packages/nuxt` |
| 3 | `apps/testimonios/nuxt.config.ts` `nitro` | Prerender with `crawlLinks`, `404.html`, and `/api/*` as the only Function route |
| 4 | `apps/testimonios/package.json` | `NITRO_PRESET` as a build input, `wrangler` as a dev dependency |
| 5 | `.github/workflows/pr-previews.yml:6`, `pr-lighthouse.yml:6` | `Deploy / Testimonios` |
| 6 | `data/workflows/projects/testimonios.yaml` | Switches off for newsletter, consent-analytics and search; the seven extras above |

## Options considered

| Option | Why not |
| --- | --- |
| Keep the 116 letter singles as pages | Median 31 words each, and lab A shows letters as a list |
| Keep the 30 posts | 29 can't be reached, since the `obra` entry of the same path wins, and the 30th already 404s |
| Keep `/volumen/<term>/` archives | They answer 500 today, and the volume pages already list each volume's interviews |
| Scrape the hidden types from the public HTML at build time | Breaks with any theme change, and #680 makes REST answer once the owner adds the snippet |
| `payloadExtraction: false`, halving the files | Client navigation would then call the content API, which isn't deployed: only `/api/*` reaches the Function and it holds only the form |
| `isr` or a hybrid, as 0033 | Pages has no `isr`, and the content changes a few times a year |
| Netlify, as Huella | The owner chose Cloudflare Pages on 8 Dec; marina-roustan already runs there |

## Consequences

This unlocks `scope-signoff`, then `content-source` and the seven extras. Everything below waits for
the owner's sign-off.

**Order.** `content-source` serves the hidden types from a mock built from the public HTML, behind
`@joinery/content`'s interface, so pages are built before #680; switching to REST is then a vendor
setting. `testimonio-page` goes first among the extras, because it is 96% of the URLs and its PDF
variant is the largest unknown. `legacy-redirects` needs the term-to-page map and #680's
Redirection export.

**Tripwires.**
- `wrangler` 4.168 run by an agent (`AI_AGENT`, `CLAUDECODE` set) turns `pages project create` into
  Workers auto-config, which fails; it ran with those variables unset. CI isn't affected.
- The project's subdomain is `testimonios-a8l.pages.dev`, since `testimonios` was taken. A new
  branch alias takes a few minutes to get its certificate.
- The free plan's cap is 20,000 files a deploy. Each prerendered page writes `index.html` and
  `_payload.json`, about 12,200 today; a volume adds about 300 interviews.
- Prerendering 6,100 pages one request at a time against WordPress would take hours: an uncached
  page renders in 2 to 4 s there. The build lists each type at `per_page=100`, about 60 requests.
- A WordPress edit reaches readers only through a production deploy; the workflow's manual run is
  that path.
- Production builds read `NUXT_CONTENT_VENDOR_BASE_URL` from the workflow; it points at the live
  site until cutover moves WordPress to another hostname.
- Resend has to verify the sending domain, a DNS change only the owner makes, before the form sends
  from the live domain.
- Yoast titles follow the default pattern, so the app writes its own.

Revisit this if a volume pushes the file count near 20,000, or if the owner wants interviews to
publish without a deploy.

## Confirmation

| Claim | Check |
| --- | --- |
| The deploy writes only files plus the form's Function | `NITRO_PRESET=cloudflare_pages NUXT_SITE_ENV=preview NUXT_CONTENT_VENDOR_BASE_URL=https://www.testimoniosparalahistoria.com pnpm exec nuxt build` in `apps/testimonios`, then `dist/_routes.json` includes only `/api/*` |
| Each PR gets a preview | `Deploy / Testimonios` on a PR touching `apps/testimonios` posts a `pr-<n>.testimonios-a8l.pages.dev` row in the previews comment |
| Every kept page is an extra | `pnpm workflow:sync testimonios` lists the seven extras with their `type` |
| Every old URL answers | An e2e spec in `legacy-redirects` requests one URL per row of the URL table on a preview deploy and gets 200 or the 301 above |
| The file count fits | After the production build, `find apps/testimonios/dist -type f \| wc -l` is under 20,000 |
