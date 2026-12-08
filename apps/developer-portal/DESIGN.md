# 🎨 Developer portal design

The tokens and the identity behind every page of the portal. The
[README](./README.md) has the rest of the app.

## Tokens

The [`design`](./layers/design) layer is the only place a value is chosen. Components use Nuxt UI's
semantic roles and Tailwind's scale; ESLint rejects bracketed values.

| Piece | Where | What it is |
| --- | --- | --- |
| `--tone-good`, `-warn`, `-bad` | [`main.css`](./layers/design/app/assets/main.css) | The three status colours; [`toneClass`](./app/utils/format.ts) maps a `Tone` to its class |
| `.data-table`, `.numeric` | `main.css` | Every table |
| `.embedded-report` | `main.css` | The frame around the coverage report |
| `variant="flush"` on `UCard` | [`app.config.ts`](./layers/design/app/app.config.ts) | A card with no body padding |
| `--state-*`, `--stage-*` | [`workflows.css`](./layers/workflows/app/assets/workflows.css) | Workflow colours, kept with that feature |
| `--usage-*` | [`telemetry.css`](./layers/telemetry/app/assets/telemetry.css) | Tooling-usage colours, kept with that feature |

The three status colours were validated as a set for contrast and colour-blind separation. Re-run
the `dataviz` skill's validator before changing one.

ESLint also rejects raw palette classes (`bg-slate-500`, `text-white`) everywhere.

## The identity

Direction E, approved in [`0039`](../../docs/decisions/0039-developer-portal-benchmark.md), is one
system in [`main.css`](./layers/design/app/assets/main.css), whose tokens [`apps/portfolio`](../portfolio/README.md) copies, set on `:root` so Nuxt UI's overlays take it too. Nothing is set under 12 px.

| Piece | What it is |
| --- | --- |
| `paper-*`, `terracotta-*` | The palette: warm neutrals and the one accent. Read through the roles, never as classes |
| `--font-display`, `--font-sans`, `--font-mono` | Fraunces, IBM Plex Sans, IBM Plex Mono |
| `text-statement`, `title`, `section`, `heading` | The display steps; with `text-2xl`, `base`, `sm` and `xs` they make the scale's eight |
| `--ui-primary` | Terracotta 600 in light, 300 in dark |
| `--tone-*` | The status colours, re-picked for these surfaces with the `dataviz` validator |
| `surface-ink` | A fill that stays dark in both modes, such as the developer rail, with its own tones |
| `<mark>` | A marked word takes the accent in italic |
| `data-figure` | A count or percentage that leads a panel: tabular, semibold |
| `data-scroll-x` | A row or table that scrolls sideways fades at its right edge |
| `scrollbar-none` | A strip that scrolls sideways with no visible bar, such as the workflow activity strip |
| View transitions | Every page change crossfades in 0.15 s |
| `data-prose`, `data-readme` | Rendered markdown keeps a 72-character measure; a README drops its own `#` title |

Every text role clears 4.5:1 on every surface, `surface-ink` included;
`pnpm brand:contrast apps/developer-portal/layers/design/app/assets/main.css` prints the table.
