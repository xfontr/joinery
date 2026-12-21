---
url: https://code.visualstudio.com/docs/debugtest/testing
kind: extension
page-types: [panel]
traits: [dark]
verdict: strong
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 VS Code: Testing view

**Strong reference.** The run-state vocabulary every VS Code user already reads without thinking:
borrow it, don't invent one.

![VS Code, the Test Explorer](./images/code-visualstudio-com-docs-debugtest-testing.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [Testing](https://code.visualstudio.com/docs/debugtest/testing) | The user's theme | Theme's test passed, failed and skipped colours |

VS Code's built-in test explorer. Above the tree, one summary row: *✓ 3/3* and *629ms*, then the
tree, where every node has a state icon (a green check, a hollow circle for not run, a red cross, a
spinner while running) and a duration as its description. A parent's icon is the worst of its
children, so a collapsed tree still shows where the failure is.

The rollup is the idea that matters for any nested status: the root tells you if anything below
needs you, so the tree can stay collapsed. The summary row above it is the same pattern as GitLens's
count line, done natively. Inline actions (run, debug, coverage) appear on the selected row and in
the view's title bar.

It's a tree of hundreds of items at times, and then the filter box does the work, not the layout.
The duration column is noise for anyone not chasing a slow test.

**Take:** the theme's test icons and colours for run state; a parent showing its children's worst
state; a one-line count above the tree. **Leave:** timings on every row.

**Not seen:** a failing run, the peek view of a failure, a tree mid-run.
