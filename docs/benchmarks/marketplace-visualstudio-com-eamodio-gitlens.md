---
url: https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens
kind: extension
page-types: [panel, dashboard]
traits: [dark]
verdict: partial
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 GitLens: Agents

**Take one thing.** The summary line, *1 needs input · 58 completed*, does more than the whole list
beneath it.

![GitLens, the Agents view and its permission card](./images/marketplace-visualstudio-com-eamodio-gitlens.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [GitLens](https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens) | The user's theme | Amber for *needs input*, violet for its own actions |

GitLens added a view of the coding agents running in the repo. The agents are grouped by branch or
worktree, each with a state icon, and the one waiting on a permission is raised into an amber card
showing the command it wants to run and *Allow* / *Deny* buttons. Above the list is a row of session
dots with *1 need input · 58 completed*.

That summary line is the idea to take. It ranks state by what it asks of the reader: the one session
that needs a person comes first and in colour, and 58 finished ones collapse into a count. Most
lists would give all 59 sessions equal rows.

The rest is crowded. The screenshot stacks a commit graph, a filter, a tree, a hover card and the
permission card into one panel, with violet buttons that belong to GitLens's own brand, not the
theme. Buttons with text and a card like this need a webview, which means its own styling and its
own keyboard handling.

**Take:** a one-line summary that counts sessions by state and names the one needing a person first;
grouping runs by worktree. **Leave:** a brand colour on the buttons; approving permissions from the
panel, which duplicates the session's own prompt.

**Not seen:** the view on its own outside the commit graph, a light theme, the empty state.
