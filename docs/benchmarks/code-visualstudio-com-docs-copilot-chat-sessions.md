---
url: https://code.visualstudio.com/docs/copilot/chat/chat-sessions
kind: extension
page-types: [panel]
traits: [dark]
verdict: partial
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 VS Code: Agent Sessions

**Take one thing.** The lines added and removed on each session row tell you what a run did without
opening it.

![VS Code, the sessions list](./images/code-visualstudio-com-docs-copilot-chat-sessions.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [Agent sessions](https://code.visualstudio.com/docs/copilot/chat/chat-sessions) | The user's theme | Blue unread dot, green and red diff counts |

VS Code's built-in list of agent sessions. Each row has a title and a second line with the agent's
icon, *+506 −546* and an age, and a blue dot marks one with news you haven't seen. Hovering shows
archive and pin.

The diff counts are the useful idea. A session that changed nothing and one that rewrote a file read
the same by title, and the counts separate them at a glance. The unread dot is also right: it tells
you which run finished since you last looked, which is what you want after switching windows.

The two-line rows cost height, and actions only appear on hover, so you have to know they're there.
Like Claude Code's list, it's sorted by time, not grouped by what the work belongs to.

**Take:** the unread dot for "finished since you looked"; a diff count where it's cheap to get.
**Leave:** actions that only show on hover.

**Not seen:** a running session, a failed one, the full-width view.
