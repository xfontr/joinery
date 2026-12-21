---
url: https://marketplace.visualstudio.com/items?itemName=GitHub.vscode-github-actions
kind: extension
page-types: [panel]
traits: [dark]
verdict: strong
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 GitHub Actions for VS Code

**Strong reference.** A *Current branch* section above *Workflows* is the simplest form of "what I'm
on, first; everything, below", and it works in a plain tree.

![GitHub Actions, the runs tree](./images/marketplace-visualstudio-com-github-vscode-github-actions.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [GitHub Actions](https://marketplace.visualstudio.com/items?itemName=GitHub.vscode-github-actions) | The user's theme | Green, red and grey status icons |

GitHub's extension for watching workflow runs. The panel is three native views stacked: *Current
branch*, *Workflows*, *Settings*. The first answers the only question that matters most of the time,
whether my branch is green, before anything else, and the same runs appear again in the full list
below. It accepts that duplication on purpose, and that's why the shortcut works.

Every node carries its state as an icon: a green check, a red cross, a grey slash for skipped, and a
spinning `sync~spin` while running. You can read the status of the branch's runs from the column of
icons alone, without reading labels. Drilling down goes run → job → step, and a step opens its log
in an editor tab, not in the panel.

It's weaker on everything else. Labels truncate at a sidebar's width (*code-analysis / security
c…*), there's no summary line or count, and the *Workflows* section is a long flat list of run
numbers that says nothing until it's expanded.

**Take:** a fixed *current* section on top that repeats items from the full list; state as a
coloured icon on every node; the long detail opens in an editor tab. **Leave:** unsummarised flat
lists of run numbers.

**Not seen:** a run in progress (the README only shows finished runs), the status bar, an empty
state.
