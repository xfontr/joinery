---
url: https://marketplace.visualstudio.com/items?itemName=GitHub.vscode-pull-request-github
kind: extension
page-types: [panel]
traits: [dark]
verdict: partial
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 GitHub Pull Requests and Issues

**Take one thing.** Sections are saved queries (*My Issues*, *Created Issues*), so the tree's
structure is the user's own triage.

![GitHub Pull Requests and Issues, the issues tree](./images/marketplace-visualstudio-com-github-vscode-pull-request-github.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [GitHub Pull Requests](https://marketplace.visualstudio.com/items?itemName=GitHub.vscode-pull-request-github) | The user's theme | The theme's; status bar blue |

GitHub's extension for reviewing PRs and working issues in the editor. The *Issues* view groups by
query, then by milestone, and an issue's inline action starts work on it: it makes the branch and
puts the issue in the status bar. On a PR's branch the panel switches to *Changes in pull request*,
and the status bar shows the PR's number.

The useful move is that context switches the panel: being on a PR's branch changes what the sidebar
leads with. That's the same "active first" idea as GitHub Actions, done by replacing the view rather
than adding a section above it. The query sections are worth noting too: grouping by "what I need to
do" beats grouping by project when the reader is one person.

It's visually bare. Rows are titles with a number, no state icon, and nothing at the root says how
many issues are waiting. The README captures date from 2020 (the status bar shows a TypeScript 4.0
dev build), so the current UI may differ.

**Take:** start work on an issue from the tree → branch → status bar; the panel changing what it
leads with when the branch has a ticket. **Leave:** rows with no state at all.

**Not seen:** the current release's UI, the PR description webview, a CI state on a PR.
