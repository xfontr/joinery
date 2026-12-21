---
url: https://marketplace.visualstudio.com/items?itemName=Atlassian.atlascode
kind: extension
page-types: [panel, detail]
traits: [dark]
verdict: partial
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 Atlassian: Jira

**Take one thing.** *Start work* on the ticket's page, with the ticket's key and the branch it
creates in the status bar afterwards.

![Atlassian, the work items tree and an issue page](./images/marketplace-visualstudio-com-atlassian-atlascode.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [Atlassian](https://marketplace.visualstudio.com/items?itemName=Atlassian.atlascode) | The user's theme | Jira's issue-type icons, blue primary button |

Jira and Bitbucket in the editor. The sidebar is a flat list of work items, key first in bold, then
the title, each with its issue-type icon. Clicking one opens a webview page with the description,
comments, details, a *Start work* button and the status dropdown. The status bar carries the Jira
account and the current issue's key.

Putting the key first in bold is the right call for people who think in ticket numbers, and the
status-bar key ties the branch to its ticket everywhere in the window. *Start work* as the page's
primary action makes the one thing you came for unmissable.

But the tree says nothing about state: *In Progress* only shows once you open the page. The issue
page is a copy of Jira's web UI, so it's a second place to maintain the same data, which is what
0050 rules out for the portal.

**Take:** the ticket number first in each row; the current ticket in the status bar; *Start work* as
the one primary action. **Leave:** rebuilding the web tracker as a webview page.

**Not seen:** the start-work flow itself, a ticket in progress, the Bitbucket views.
