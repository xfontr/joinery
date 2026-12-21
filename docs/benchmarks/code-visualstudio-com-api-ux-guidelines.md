---
url: https://code.visualstudio.com/api/ux-guidelines/views
kind: design-system
page-types: [docs, panel]
traits: [dark]
verdict: strong
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 VS Code UX Guidelines

**Strong reference.** It defines the panel, not just describes it: anything an extension draws
outside these rules looks foreign next to the built-in views.

![VS Code UX Guidelines, a tree view example](./images/code-visualstudio-com-api-ux-guidelines.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [code.visualstudio.com/api/ux-guidelines](https://code.visualstudio.com/api/ux-guidelines/views) | The user's UI font | The user's theme |

Microsoft's rules for extension UI: view containers, views, the status bar, Quick Picks,
notifications, webviews. An extension has no type or palette of its own: the tree, its icons and its
colours all come from the user's theme. So the design work is choosing primitives and the order of
information, and this is the page that lists the primitives.

Its best advice is restraint. Views are few, named for what they hold, and don't duplicate the
built-in ones. Webviews are for what native UI can't express, not for restyling. The status bar is
split by scope: left for the workspace, right for the current file. Background colour there is
reserved for errors and warnings, which the API enforces: `StatusBarItem.backgroundColor` accepts
only `statusBarItem.errorBackground` and `statusBarItem.warningBackground`.

The API typings show what the tree can carry, and that's more than the guidelines' pictures suggest.
A `TreeItem` has a label, a dimmer `description`, a Markdown tooltip and a `ThemeIcon` that takes a
`ThemeColor`, and that colour is applied only in trees. `sync`, `loading` and `gear` spin with
`~spin`. A `TreeView` has a `message` line above its items, a `description` beside its title and a
numeric `badge` on the container's icon. What it can't do: two-column layouts, buttons with text,
progress bars inside an item, or any typography.

The weakness is the examples: a "Notepad" tree of folders, which shows the frame and nothing about
handling state. For state, look at the Testing view and GitHub Actions.

**Take:** native primitives first; a webview only for what a tree can't show; status bar background
only for trouble. **Leave:** nothing; this is the floor every direction stands on.

**Not seen:** the webview and Quick Pick pages in depth; high-contrast themes.
