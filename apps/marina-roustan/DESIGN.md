# 🎨 Marina Roustan design

The tokens for the rebuild of [marinaroustan.com](https://marinaroustan.com/), extracted from the
live site with [`pnpm brand:extract`](../../infrastructure/scripts/src/brand/README.md) on
15 Nov 2026. Tone is the one row a person wrote.

## What stays recognizably Marina

| Ingredient | Direction |
| --- | --- |
| Paper | Pale blue `#DEF1FC` as the page, with white `#FFFFFF` bands between sections |
| Ink | Slate blue `#375B6F` for body text and headings alike |
| Primary | Sky blue `#5E98B8` for links and subtitles; `#2F586D` whenever it carries text |
| Accent | Ochre `#B6671E` on the calls to action and the kickers; `#7E3F00` whenever it carries text |
| Type | Lato throughout: 700 for headings, 300 for body text at 21 px |
| Tone | A calm clinical practice: flat illustrations on pale blue, one ochre button per section, rounded cards, no photography beyond the portrait |

## Where the approved lab departs

The owner approved direction E on 2 Dec 2026 ([#579](https://github.com/xfontr/joinery/pull/579)).
It keeps the palette above and changes how it is used.

| Ingredient | Approved |
| --- | --- |
| Paper | `paper-50` as the page, `paper-100` bands behind the hero, Hola and page intros, white behind the contact section |
| Ink | `ink-700` for body text at 18 px, `ink-800` for headings, links, the cancer band and the footer; muted text is `ink-500` darkened to `ink-muted` so it passes AA on every surface |
| Accent | `ochre-600` on every primary button and on the sun in the hero arch, so white text on it passes AA |
| Type | Inter Tight throughout, headings at 500 with −0.03em tracking, on the lab's fluid steps (`text-display`, `text-section`, `text-page`…) |
| Buttons | Fully rounded, set once on `ui.button` in `app.config.ts`; outline buttons ring in ink |

## Structure

| Path | Role |
| --- | --- |
| [`layers/design/app/assets/main.css`](./layers/design/app/assets/main.css) | Every token: palettes, type scale, Nuxt UI's semantic roles pointed at them, and the base focus ring |
| [`layers/design/app/app.config.ts`](./layers/design/app/app.config.ts) | Nuxt UI's colour aliases: primary tide, secondary ochre, neutral ink, error danger |
| [`layers/design/nuxt.config.ts`](./layers/design/nuxt.config.ts) | Loads `main.css`, turns colour mode off and has `@nuxt/fonts` serve Inter Tight at 400, 500 and 600 |

## Tokens

Palettes `paper`, `ink`, `tide`, `ochre` and `danger` run 50–950, with each live colour unchanged at
its step. `danger` is invented; the site has no error colour.

The table below is the output of `pnpm brand:contrast
apps/marina-roustan/layers/design/app/assets/main.css`. Re-run it and replace the table after any
token change.

| Role | Token | Surface | Ratio |
| --- | --- | --- | --- |
| `--ui-text-dimmed` | `ink-muted` | `--ui-bg` → `paper-50` | 5.46:1 |
| `--ui-text-dimmed` | `ink-muted` | `--ui-bg-muted` → `paper-100` | 4.91:1 |
| `--ui-text-dimmed` | `ink-muted` | `--ui-bg-elevated` → `white` | 5.69:1 |
| `--ui-text-dimmed` | `ink-muted` | `--ui-bg-accented` → `paper-200` | 4.53:1 |
| `--ui-text-muted` | `ink-muted` | `--ui-bg` → `paper-50` | 5.46:1 |
| `--ui-text-muted` | `ink-muted` | `--ui-bg-muted` → `paper-100` | 4.91:1 |
| `--ui-text-muted` | `ink-muted` | `--ui-bg-elevated` → `white` | 5.69:1 |
| `--ui-text-muted` | `ink-muted` | `--ui-bg-accented` → `paper-200` | 4.53:1 |
| `--ui-text-toned` | `ink-600` | `--ui-bg` → `paper-50` | 6.98:1 |
| `--ui-text-toned` | `ink-600` | `--ui-bg-muted` → `paper-100` | 6.26:1 |
| `--ui-text-toned` | `ink-600` | `--ui-bg-elevated` → `white` | 7.27:1 |
| `--ui-text-toned` | `ink-600` | `--ui-bg-accented` → `paper-200` | 5.79:1 |
| `--ui-text` | `ink-700` | `--ui-bg` → `paper-50` | 9.87:1 |
| `--ui-text` | `ink-700` | `--ui-bg-muted` → `paper-100` | 8.86:1 |
| `--ui-text` | `ink-700` | `--ui-bg-elevated` → `white` | 10.28:1 |
| `--ui-text` | `ink-700` | `--ui-bg-accented` → `paper-200` | 8.19:1 |
| `--ui-text-highlighted` | `ink-800` | `--ui-bg` → `paper-50` | 14.41:1 |
| `--ui-text-highlighted` | `ink-800` | `--ui-bg-muted` → `paper-100` | 12.94:1 |
| `--ui-text-highlighted` | `ink-800` | `--ui-bg-elevated` → `white` | 15.01:1 |
| `--ui-text-highlighted` | `ink-800` | `--ui-bg-accented` → `paper-200` | 11.95:1 |
| `--ui-primary` | `tide-600` | `--ui-bg` → `paper-50` | 7.36:1 |
| `--ui-primary` | `tide-600` | `--ui-bg-muted` → `paper-100` | 6.61:1 |
| `--ui-primary` | `tide-600` | `--ui-bg-elevated` → `white` | 7.67:1 |
| `--ui-primary` | `tide-600` | `--ui-bg-accented` → `paper-200` | 6.11:1 |
| `--ui-secondary` | `ochre-600` | `--ui-bg` → `paper-50` | 7.76:1 |
| `--ui-secondary` | `ochre-600` | `--ui-bg-muted` → `paper-100` | 6.96:1 |
| `--ui-secondary` | `ochre-600` | `--ui-bg-elevated` → `white` | 8.08:1 |
| `--ui-secondary` | `ochre-600` | `--ui-bg-accented` → `paper-200` | 6.43:1 |
| `--ui-error` | `danger-600` | `--ui-bg` → `paper-50` | 7.94:1 |
| `--ui-error` | `danger-600` | `--ui-bg-muted` → `paper-100` | 7.13:1 |
| `--ui-error` | `danger-600` | `--ui-bg-elevated` → `white` | 8.27:1 |
| `--ui-error` | `danger-600` | `--ui-bg-accented` → `paper-200` | 6.59:1 |
| `--ui-text-inverted` | `white` | `--ui-bg-inverted` → `ink-800` | 15.01:1 |

The brand tide (`tide-400`, 2.72:1 on paper) and ochre (`ochre-500`, 3.66:1) fail as
text, so the roles take their 600 steps; the brand steps stay for fills and decoration.

| Type step | Spec (Lato, at 1280 px) | Where the live site uses it |
| --- | --- | --- |
| `text-h1` | 55 px, 0.9, 700 | The home page's h1 |
| `text-h2` / `h2-sm` | 52.5 / 48 px, 1.1, 700 | Section titles |
| `text-h3-lg` | 40 px, 1.2, 500–700 | Service titles |
| `text-h3` | 23 px, 1.2, 600 | Card and subtitle headings, the most-used h3 |
| `text-card` | 21 px, 1.2, 700 | Small headings in the credential row |
| `text-body` | 21 px, 1.6, 300 | Running text |

The controls' radius is `rounded-md`, Nuxt UI's control radius, at 7 px, the commonest radius on
the site's links and buttons; `--ui-radius` is `calc(7px / 1.5)` because `rounded-md` is 1.5 × it.

Colour reaches a component through Nuxt UI's roles (`bg-muted`, `text-primary`…), never a palette
step: [`eslint.config.ts`](./eslint.config.ts) rejects every `-50`…`-950` colour utility and any
arbitrary type or colour value. Need a new one? Add a role or token to `main.css`.

## Components

What the approved pages render, built on Nuxt UI in `component-kit`. Pages are Inicio (I), Terapias
(T), Sobre mí (S), Publicaciones (P), a post (A) and Contacto (C). The lab is a design to rebuild,
not code to copy.

| Component | Holds | On |
| --- | --- | --- |
| Site header | Name, Terapias · Sobre mí · Publicaciones, a "Pide cita" button; under 760 px the links fold into a "Menú" disclosure with the phone | All |
| Site footer | Name, credentials and a "Pide cita" button; address with "Cómo llegar"; phone, WhatsApp and email; the nav; © and legal links | All |
| Call bar | Phone, WhatsApp and "Escribir" pinned to the bottom on phones, shown once the hero scrolls away | I |
| Hero | H1, lead, solid and outline buttons, a credentials line, and the arch illustration rising from the band's bottom edge | I |
| Arch illustration | Inline SVG: two chairs, a table with a plant, the sun in `ochre-600`, filled with the page colour so it melts into the next section | I |
| Page intro | H1 and a lead on a `paper-100` band | T, P |
| Areas grid | Title and one line per area, three columns on desktop | I |
| Hola | Portrait standing on the band's bottom edge, heading, intro, credential pills; on Inicio also "Escríbeme" and a books-and-articles line | I, S |
| Service rows | Illustration and text alternating sides, then a one-line court-referral note | I |
| Concern list | Each concern with its detail and a "Cuéntame" link to the contact section | T |
| Court-referral card | "¿Te deriva un juzgado o un abogado?" with links to contact and Sobre mí | T |
| Cancer band | Dark band: book cover, kicker, heading, two paragraphs, "Hablar de tu caso" | I, T |
| Testimonials | One large quote, the rest stacked with rules between; real testimonials only | I |
| Latest posts | Year and title rows linking to posts | I |
| Post entry | A ruled row: date and an "En inglés" flag, then title and a two-line excerpt; no image | P, A |
| Post body | `paper-100` header with back link, H1, byline and a small cover beside it on desktop; prose at 42 rem beside a sticky "Escrito por" aside with "Pide cita" | A |
| CV sections | Experience as ruled cards, education and publications as year rows, memberships, a PDF download | S |
| Contact section | Heading, lead, outline call and WhatsApp buttons, address with "Cómo llegar", and the contact form | I, T, C |
| Contact form | Name and phone-or-email side by side, optional message, consent, "Enviar mensaje" and "o llama al"; no topic step | I, T, C |

## Not done yet

Dark theme (`ui.colorMode` is off), small-screen type (only 1280 px was extracted), and per-component
theme files.
