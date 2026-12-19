# 🔗 docs

How the portal turns the repo's markdown into pages: the link rewriter and the wiki tree.

## Doc links

Docs link to files the GitHub way. [`remarkDocLinks`](../../tools/lib/remarkDocLinks.ts) rewrites each
link at parse time: a markdown target becomes a route, anything else a link to the repo. A broken
link renders as plain text, and [`pnpm docs:verify`](../../tools/verify/README.md) fails on it. Fix a link that
breaks here in [`docLinks.ts`](./shared/docLinks.ts), not in the doc.

`@nuxt/content` lower-cases every route, so anything joining a route to a repo path goes through
[`toCollectionPath`](./shared/docPages.ts).

## The wiki tree

Derived from paths alone, so a new doc appears on its own. Changelogs, dated audits, numbered
decisions and benchmark entries are left out of the tree since each has its own page; CLAUDE.md
files are left out of the collection and link to GitHub. ⌘K search fetches the docs' sections on first
open rather than with the layout, which kept them out of every page's payload.
