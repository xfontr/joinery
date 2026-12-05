# 📓 Marina Roustan diary

What in the workflow worked and what went wrong. The format and when to write are in
[the workflows README](../../../docs/workflows/README.md#diary).

- 2026-11-15 · map · #447 · design-tokens writes the app's DESIGN.md and eslint config, but the map doesn't make it depend on app-scaffold (#448)
- 2026-11-15 · friction · #446 · guard-live.sh blocks every /wp-json request, so the discovery spike couldn't probe the old site; its block was commented out on the owner's word
- 2026-11-15 · worked · #446 · One read-only probe script mapped the old site in about a minute: 7 pages, 10 posts, 19 sitemap URLs
- 2026-11-15 · rule · #446 · One decision report per spike block made 5 reports for a 17-URL site; the owner kept one discovery report and dropped the rest
- 2026-11-15 · estimate · #446 · 19 SP, about 55 min from pick to merge, most of it writing five reports and folding them into one
- 2026-11-15 · map · #444 · `page-template` was one block per page, while the owner builds one template per layout; fixed in #444, before the diary started
- 2026-11-15 · rule · #446 · Decide-before-you-file held back 22 of 25 tickets until #446 closed; the owner expected the whole map filed
- 2026-11-15 · friction · Settling `scope-signoff` meant hand-editing the project file, and the owner sees no point in a ticket for a decision; a settle control was added to the project page
- 2026-11-15 · friction · The snapshot stayed stale after #451 merged and `master` was checked out; `workflow:sync` now runs from the post-checkout and post-merge hooks
- 2026-11-15 · friction · `workflow:sync` exits 1 on every run because `huella-legal-editorial` has no milestone on GitHub
- 2026-11-15 · friction · The portal's sidebar submenus only unfolded from their arrow, which the owner reported as broken; an entry now unfolds on click
- 2026-11-15 · worked · `scope-signoff` settled from the project page with no ticket, the settle control's first real use
- 2026-11-15 · estimate · #448 · 18 SP, about 1 h 55 min from pick to merge through /ship-issue, 57 min of it with the PR open
- 2026-11-15 · friction · #465 · Filing the next wave in a loop filed the `design-approval` owner ticket, though the owner settles decisions from the page; closed as not planned
- 2026-11-15 · friction · #460 · The lab took three rounds where the map expects one; the first two were rejected outright as copies of the live site, with decorative shapes and content the lab invented
- 2026-11-15 · map · #460 · No block asks up front whether a rebuild is a straight copy or a full redesign; the lab assumed "similar to the live site", which cost the two rejected rounds
- 2026-11-15 · map · #447 · `design-tokens` and `brand-extraction` come before `design-lab`, so tokens taken from the live site anchored every lab direction to it; the lab should pick the direction and the tokens follow
- 2026-11-15 · map · #447 · `brand-extraction` was over-built: a whole extraction script for a few colours and a font, from a site with no design system to learn from
- 2026-12-02 · friction · #460 · The approved direction was a merge of two labs (lab 2 D's hero and structure with lab 1 L+K's type, colours and sections), so "pick one direction per page" never fit how the owner chose
- 2026-12-02 · friction · #579 · Merged on a red master (alba-tomico coverage) at the owner's call, and without the estimate line the close step expects, because the PR went in through `gh api` past the hooks
- 2026-12-02 · map · #579 · The approved lab redrew the page map: Terapias and Sobre mí became custom pages, and servicios and libro cáncer folded into Terapias, so the scope sign-off's extras were rewritten at design approval
- 2026-12-02 · friction · #459 · A one-off migration of 10 posts and 3 pages got a reusable `wp:export` script in `infrastructure/scripts`, with deps, a spec and docs, because the ticket and 0038 asked for a re-runnable export; the owner had it deleted as clutter, and the content was kept from a scratchpad run
- 2026-12-02 · estimate · #580 · 2 SP, took about 15 min: the approved lab pages were the whole input; the DESIGN.md departures table came along because the extracted tokens no longer described the design
- 2026-12-02 · estimate · #459 · 5 SP, took about 1.5 h, most of it on a reusable export script the owner had deleted; the migration itself was a scratchpad run plus a field-by-field check against the REST API
- 2026-12-03 · map · #461 · The `content-source` ticket was filed with the template's "CMS through `@monorepo/content`, or Markdown through Nuxt Content" and "Start from: `packages/content`", though 0038 and #459 had settled in-repo Markdown; the agent summarised it as a vendor read and only the owner caught it, so an unattended run would have wired a CMS
- 2026-12-03 · estimate · #461 · 21 SP, about 10 min from pick to PR: Nuxt Content over the migrated Markdown and a copy of Alba Tomico's deploy; the Netlify project and its site-ID variable were not yet created, so the preview is unproven
- 2026-12-03 · friction · #461 · The agent built the deploy on Netlify, the host 0038 named, though the owner deploys this site on Cloudflare Pages; it shipped with auto-merge on, and the preview run created a stray randomly named Netlify site because no site ID existed, so a merge would have sent production there too
- 2026-12-03 · map · #581 · `component-kit` says "with specs and stories" though `storybook` is off for this project, so #581–#583 asked for stories that have nowhere to live; the template summary now makes stories depend on the switch
- 2026-12-03 · friction · #581 · Every component was first built with hard-coded Spanish copy because the app had no i18n; the owner expects i18n by default even on a one-language site, so `@nuxtjs/i18n` was wired mid-ticket and every component rewritten onto `$t`
- 2026-12-03 · friction · #581 · Coverage counts every `app/**/*.vue`, so the writing-tests rule against speccing display-only components left the app at 62%; the owner chose one spec per component
- 2026-12-03 · estimate · #581 · 21 SP block shared with #582 and #583, about 1 h 30 min from start to PR: 17 components, the approved tokens and Inter Tight in `layers/design`, then the i18n rewrite
- 2026-12-04 · rule · #462 · `fast` still bundles only inside one stage and only blocks with identical waits, so rendering-strategy, security with observability, and images became three tickets though all four were free once #461 closed
- 2026-12-04 · map · #462 · rendering-strategy carries Huella's 13 SP of SSR route rules, but this site prerenders every route for Cloudflare Pages, so the block is a few config lines and a paragraph
- 2026-12-04 · map · #463 · observability has no switch, so a site the owner wants no Grafana on got the Huella `packages/observability` ticket, and field caps and rate limits were filed apart from the contact form they guard
- 2026-12-04 · estimate · #607 · 5 SP in place of the 26 the three tickets carried, about 50 min: the kit and a preset hook were a few lines, and most of it went on IPX failing to open accented filenames
- 2026-12-04 · estimate · #582 · 21 SP block shared with #581 and #583, about 40 min from start to PR: the contact form and its schema, the header's "Menú" disclosure and 44 px targets; most of the time went to two Nuxt UI form behaviours, focus lost while inputs are disabled and no re-validation before blur
- 2026-12-04 · estimate · #583 · 21 SP block shared with #581 and #582, about 25 min from start to PR: three fixes (no `UApp` locale, `lang` missing from the content schema, silent new-tab links) and the rest clean; #581 had shipped with the `lang` schema gap, which no spec could see because each one passed `lang` in directly
- 2026-12-04 · map · #584 · search shipped on the template's default because the scope sign-off never asked about it; the owner caught it when #584 came up, and the approved lab had no search anywhere
- 2026-12-04 · estimate · #584 · 13 SP once search was dropped, about 35 min from start to PR: the kit made Terapias pure assembly and the shell one layout; the only gap was a slot so the court-referral aside could sit inside the concerns section, as the lab draws it
- 2026-12-04 · estimate · #587 · 18 SP, about 45 min from pick to PR: both pages were kit assembly over a new `about.yml`; the time went to the static-site traps, a trailing slash the CV link picked up and `?page=` pagination that Cloudflare would have served as page 1. The posts carry no categories or tags, so the ticket's category and tag criteria had nothing to build
- 2026-12-04 · map · #585 · the contact form needs a server, but the map put a static Cloudflare Pages host under it with nothing to say so; the ticket stopped on a hosting decision (a Pages Function) and the rate limit moved to go-live, since a Function can't bind Cloudflare's limiter
- 2026-12-04 · estimate · #585 · 17 SP, about 2 h from start to PR: Huella's forms and contact layers copied almost as-is, the kit's header and footer needed one line each; most of the time went to the hosting switch and to Nuxt writing `404.html` as an empty shell whatever the prerender option said
- 2026-12-05 · estimate · #588 · 13 SP, about 40 min from pick to PR: every section already had a kit component, so the page was assembly over a new `home.yml`; the gaps were the lab's scroll reveal on the areas and services, a home-sized Hola, and three service illustrations that had only lived in the lab
- 2026-12-05 · estimate · #590 · 8 SP, about 1 h from start to PR: the field p75 half waits for launch, so the work was a local mobile Lighthouse pass; the build was shipping every image unresized and unconverted, because the cloudflare_pages preset resolves the image provider to none
