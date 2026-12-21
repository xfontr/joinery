---
url: https://marketplace.visualstudio.com/items?itemName=nrwl.angular-console
kind: extension
page-types: [panel]
traits: [light]
verdict: partial
used-for: [vscode]
analysed: 2026-12-21
---

# 🔖 Nx Console

**Take one thing.** A *Recent CI pipeline executions* view under *Projects*: live run state next to
the structure it belongs to.

![Nx Console, the projects tree and CI runs](./images/marketplace-visualstudio-com-nrwl-angular-console.webp)

| Site | Fonts | Colours |
| --- | --- | --- |
| [Nx Console](https://marketplace.visualstudio.com/items?itemName=nrwl.angular-console) | The user's theme | Green checks, a spinner on the running pipeline |

The Nx extension, and the closest thing to this repo's case: a monorepo's projects in a sidebar. The
*Projects* tree is the workspace → project → target. Below it, a separate view lists recent CI runs:
the running one has a spinner and an elapsed time (*9m 43s*), its jobs have green checks, and inline
icons open it in Nx Cloud.

Splitting the stable structure (projects) from the moving state (runs) into two views is right. The
structure is browsed, the runs are glanced at, and each can collapse without hiding the other.
Elapsed time on the running item is the cheapest progress signal there is.

The *Projects* tree is an outline of config, not a status: nothing on a project says whether
anything is happening there. It lists every target, so the tree runs long, and the target names
(*htmlDependencyReport*) are for people who already know them.

**Take:** structure and live runs as separate stacked views; elapsed time on a running item.
**Leave:** a project tree that's only an outline, with no state.

**Not seen:** a failed pipeline, a dark theme, the task-running view.
