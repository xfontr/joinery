# 📓 Testimonios para la Historia diary

What in the workflow worked and what went wrong. The format and when to write are in
[the workflows README](../../../docs/workflows/README.md#diary).
- 2026-12-08 · friction · #674 · `pnpm new:app` refused apps/testimonios-para-la-historia because #560's mock-ups already lived there; moved them aside by hand and back after
- 2026-12-08 · friction · #674 · `issue:pick` slugs the whole area and title, so the branch ran to 105 characters; the owner renamed the project to `testimonios`
- 2026-12-08 · estimate · #674 · 2 SP, about 25 min from filing to PR; the time went to two renames (to `tplh`, then `testimonios`) and a branch-length limit the long branch prompted
- 2026-12-08 · friction · #674 · `pnpm new:app` wrote an `error.vue` with no spec, so the fresh app failed CI's 40% coverage threshold; the generator now writes the spec too
- 2026-12-08 · map · #676 · `website-rebuild` files brand and tokens before the lab, but this redesign changes the brand, so tokens can't come before the direction; closed as not planned until design approval
- 2026-12-08 · estimate · #677 · 16 SP, about 55 min from filing to PR; huella-legal's e2e and the `env` feature covered most of it, so the points ran high
- 2026-12-08 · friction · #677 · `pnpm new:app` writes no catch-all page, so the first e2e run failed on vue-router's no-match warning for an unknown path; copied alba-tomico's `[...slug].vue`
- 2026-12-08 · friction · #677 · huella-legal's dev mock only logs a request to the live host and lets it through; this one fails it as a network error so dev never reaches the live site
- 2026-12-09 · map · #682 · the client approved #560's D before any discovery closed, so `design-lab` was filed by hand ahead of `content-audit`, `feature-inventory` and `design-tokens`; `workflow:file` has no way to file a block whose needs a decision already made moot
- 2026-12-10 · friction · #682 · the hero took six rounds: captions over every face buried them, and test pages drawn at one face size while the real pages used another misread "a little bigger" twice
- 2026-12-11 · estimate · #682 · 13 SP, three days from filing to PR; most of it went to the hero, and the owner picked A with B's A–Z index over three new directions
- 2026-12-11 · map · #691 · `lab-review` was filed after `design-approval` had settled, so its findings could only be posted on the closed #682 for the build to apply instead of shaping the pick
- 2026-12-11 · friction · #691 · ADR 0043's `detect <url>` timed out at 30 s on the Vite dev server at both widths; scanned over `--cdp` with Chrome at 1280 and Chromium headless shell at 390, since headless Chrome won't go under 500 px
- 2026-12-11 · estimate · #691 · 3 SP, about 1 h 15 min from pick to PR; most of it went to getting the detector to scan the dev server, not to the review
- 2026-12-11 · estimate · #692 · 3 SP, about 15 min from filing to PR; the live site's TH book mark redrawn on the lab tokens left little to pick, and the owner was away so the agent chose among four candidates
- 2026-12-11 · friction · #675 · guard-live.sh blocks `/wp-json` for subagents and #680's snippet isn't in, so the audit came from the sitemaps and a crawl of the public HTML, at about 35 pages a minute; 2,570 of 5,793 interviews were read
- 2026-12-11 · friction · #675 · wrangler 4.168 under an agent turned `pages project create` into Workers auto-config and failed; ran it with `AI_AGENT` and `CLAUDECODE` unset
- 2026-12-11 · rule · #675 · Data before taste paid off after the fact: 44% of sampled interviews are only a PDF link and 95% carry no role, which the approved lab's index assumes
- 2026-12-11 · estimate · #675 · 19 SP, about 3 h from pick to PR; most of it the slow crawl of the live site
- 2026-12-11 · estimate · #690 · 8 SP, about 1 h from pick to PR; the lab already held every value, so brand:extract only filled radius and error, and the lab's class names needed the tailwind lint scoped off `app/lab`
- 2026-12-11 · friction · #701 · `@joinery/content` held only WordPress's four built-in types, so a site with custom post types needed the package opened first (the 2026-10 audit's Q1 and Q2)
- 2026-12-11 · friction · #701 · built before its ticket existed, on a `prebuild/` branch the commit-msg hook refuses, so the staged work had to be carried onto the ticket branch by hand
- 2026-12-11 · estimate · #701 · 21 SP, about 2 h 30 min from start to PR; most of it the custom-type support in the package and the dev sample read from the live site's HTML
- 2026-12-14 · estimate · #706 · 3 SP, about 45 min of work from pick to PR; most of it went to the 20,000-file cap, which leaves room for one prerendered rendition per interview portrait
- 2026-12-14 · map · #707 · the security block was already live from the kit's `security: true` and the preset's `_headers`, field caps and rate limits belong to the contact form (#709), and observability was skipped as on marina-roustan, so the ticket was a spec and a README paragraph
- 2026-12-14 · estimate · #707 · 2 SP, about 20 min of work from pick to PR, spread over a usage-limit pause
- 2026-12-14 · friction · #702 · the fake WordPress matched slugs byte for byte, so a prologue whose slug WordPress stores percent-encoded (`il%c2%b7lustre`) 404'd once the prerender listed every slug; it now decodes both sides as WordPress does
- 2026-12-14 · estimate · #702 · 13 SP, about 1 h of work from pick to PR (split over a usage-limit pause); #701 had already put every page on files and `/api/*` on the Function, so the points ran high and the work was the slug listing, the content routes' exclusion and the rebuild cron
- 2026-12-14 · estimate · #703 · 21 SP with #704 and #705, about 3 h of work from pick to PR plus a wait on #701; the kit was prebuilt before sign-off, and the review pass found four fixes (zoom label, Escape focus, a repeated cover alt, an unused prop)
- 2026-12-19 · estimate · #708 · 13 SP across four blocks, about 3 h of work from pick to PR over a network outage; most of it went to mapping the 36 volume pages to their terms from the live breadcrumbs, since REST hides the taxonomy
- 2026-12-19 · friction · #708 · CI's e2e build has no WordPress, so the first content link on a crawled page (the footer's Aviso legal) failed the prerender; the rendering module now stops crawling when no WordPress is set
- 2026-12-19 · friction · #711 · the first pages that read content broke CI's e2e build: Nuxt prerenders every static page under the `/**` prerender rule, and with no WordPress at build time each baked in a failed read; a build without one now prerenders only the listed routes
- 2026-12-19 · estimate · #711 · 20 SP, about 2 h of work from pick to PR over a network outage and a lost worktree; the kit covered the layouts, and the work was the e2e prerender trap, letters as plain text and the index taking links
- 2026-12-19 · map · #709 · the header, footer and navigation shipped with the component kit (#719), so the ticket closed that block by pointing at it; the contact band's A9 fix raised the night field edge to 3.97:1 and gave the error and secondary roles night values
- 2026-12-19 · estimate · #709 · 13 SP, about 1 h 30 min of work from pick to PR over two network outages; the form was prebuilt before sign-off and carried onto the ticket branch, so the work was the error pages, the band and the night-role contrast
