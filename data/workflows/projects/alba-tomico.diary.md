# 📓 Alba Tomico diary

What in the workflow worked and what went wrong. The format and when to write are in
[the workflows README](../../../docs/workflows/README.md#diary).

- 2026-11-28 · map · #545 · visual-baseline marks each bug fix or keep "for the scope sign-off", but scope-signoff needs nothing, so the owner signed it off before the bug list existed
- 2026-11-28 · map · #544 · app-scaffold asks the app to refuse to start on a missing variable, but the first required ones are ImageKit's from imagekit-vendor; shipped the check with none listed
- 2026-11-28 · map · #545 · every page block waited on the ImageKit spike through images; the owner had the pages built on mock views first, so images now swaps the mock for ImageKit after them
- 2026-11-28 · estimate · #544 · 5 SP, took about 45 min: marina-roustan's scaffold copied almost as-is; the token lint bans and their spec took most of it
- 2026-11-29 · estimate · #546 · 16 SP, took about 3 h of work over a day: measuring every text and grid box against the live site found most of the fixes; picsum mock photos made e2e take 45 min until the app served its own
- 2026-11-29 · estimate · #547 · 8 SP, took about 1 h: the port was quick; measuring against live showed the box units were off, and #546's missed coverage had to be made up here
- 2026-11-29 · friction · #546 · PR #551 merged with CI red on alba-tomico's coverage thresholds, because `pnpm check` runs `test` and not `test:coverage`; #547 brought it back
- 2026-11-29 · map · #545 · the owner dropped hosting-rendering: the host is picked when ci-deploy is built, with no spike or report for it
- 2026-11-29 · estimate · #545 · 10 SP, took about 1.5 h over two agents: the capture script and the read-only ImageKit listing took most of it
- 2026-11-29 · estimate · #548 · 3 SP, took about 30 min: measuring the live gallery showed the port on the wrong layout and breakpoint
- 2026-11-29 · estimate · #556 · 8 SP, took about 1.5 h: the report's counts made the live check match in one pass; its ordering rule read two ways on film scans and `16_08_2023` names, so the old split-on-hyphen parse decided it
- 2026-11-29 · estimate · #557 · 8 SP, took about 1 h: copying the Huella workflow was quick; the build hook took most of it, because a stopped Netlify project ignores hooks, so builds stay active and an ignore command cancels the Git ones
- 2026-11-29 · estimate · #564 · 5 SP, took about 2.5 h: the layer split was quick to move, and naming the core took three passes, since "view" covered both the genres and the home and contact backdrops
- 2026-11-29 · map · #564 · a review after the page blocks found the app off huella-legal's layer rules and unprerendered, which no block covered, so architecture-review joined the map as an extra
- 2026-11-29 · map · #566 · images' reuse named huella-legal's server/plugins/cdn.ts, which only marks 5xx no-store; huella's renditions are `@nuxt/image`'s `NuxtImg`, so that was the method copied
- 2026-11-29 · estimate · #566 · 5 SP, took about 1.5 h: the mappers and routes were quick; prerendering reads ImageKit at build time, so the fake had to preload into the build, not just the e2e server
- 2026-11-30 · estimate · #549 · 13 SP, took about 5 h over many rounds with the owner: the first pass was too much and too slow, most of it went to tuning, and a parallel agent on the same files held the clean-up back
- 2026-11-30 · friction · #549 · the owner rejected the first lab as excessive, then twice caught motion changing the layout (photo sizes and offsets, the menu card's place); the app's CLAUDE.md now says motion only moves what is laid out
- 2026-11-30 · map · #549 · motion named GSAP for the page transitions; view transitions carried them, and GSAP kept only the scroll-driven parts
- 2026-11-30 · estimate · #575 · 10 SP, took about 1.5 h: SEO copied from huella-legal almost as-is; the time went to finding the renditions upscaled the owner's already-compressed files, and to a sitemap that's empty on every noindex build
- 2026-11-30 · map · #575 · the render-modes criterion was already met by #557's upload build hook and the full prerender, so seo-performance drew work that was done
- 2026-12-04 · estimate · #617 · unpointed prod bug off the map, took about 1 h: headless WebKit on the live site found the cause in the network log, and the new spec caught a second mismatch, the dropped `q-90`, that reading the code had missed
- 2026-12-10 · estimate · #683 · unpointed client rejection off the map, took about 1 h: #570 couldn't be reverted outright since #575, #604 and #617 had built on it, so the motion came out by hand against the pre-#549 files
- 2026-12-10 · friction · #549 · the client rejected every animation #549 added, after the owner had approved them; motion for this client needs her sign-off, not only the owner's
- 2026-12-10 · map · #557 · the ImageKit build hook fires on upload only, so a deleted photo stayed live until the next build; #683 adds a twice-monthly scheduled rebuild
