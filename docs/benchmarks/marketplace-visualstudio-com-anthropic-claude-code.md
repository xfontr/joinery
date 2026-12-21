---
url: https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code
kind: extension
page-types: [panel]
traits: [dark, one-accent]
verdict: partial
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 Claude Code for VS Code: Sessions

**Take one thing.** One dot, age on the right, nothing else: the quietest way to show which sessions
are alive.

![Claude Code, the sessions list beside a session](./images/marketplace-visualstudio-com-anthropic-claude-code.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [Claude Code](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code) | The user's theme | Orange for the live session, grey otherwise |

The sessions list in Claude Code's own panel, and the sessions the extension's runs will actually
be. Each row is a title and an age (*now*, *35m*, *2d*). The session that's working has an animated
orange dot, the ones alive but idle have grey dots, and finished ones have none. *Local* and *Cloud*
tabs split where they run.

What works is how little it says. Three states, told apart by one mark, and the age column does the
sorting work a timestamp would do in a table. It reads in half a second.

What it doesn't do is group: sessions sit in one list by recency, not by project or ticket, so with
five worktrees running you'd read titles to find yours. And the tabs, the dot animation and the age
column aren't tree primitives, so this is a webview.

**Take:** a single state mark per run and a right-aligned age; the session's own name as the row
label. **Leave:** a flat list with no grouping.

**Not seen:** an error or a session waiting on permission, a light theme, the *Cloud* tab.
