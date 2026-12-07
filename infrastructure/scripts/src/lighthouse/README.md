# 🚦 lighthouse

The comment [`pr-lighthouse.yml`](../../../../.github/workflows/pr-lighthouse.yml) leaves on a PR:
each metric's median over the runs, master against the PR's preview, flagged when the change is
bigger than run-to-run noise. Run by that workflow only.

| Command | Reads | Does |
| --- | --- | --- |
| `pnpm lighthouse:compare` | `reports/{baseline,preview}-<n>.json` at the repo root, `APP`, `BASELINE`, `PREVIEW`, `PR`, `RUNS`, `GITHUB_REPOSITORY`, `GH_TOKEN` | Posts the app's comparison, or edits the one an earlier run left |

## Structure

```
main.ts               read the reports, build the comment, post or edit it
adapters/reports.ts   the Lighthouse JSON reports the workflow wrote
domain/compare.ts     the metrics, their noise floors, the median and the verdict
```

Each app gets its own comment, keyed by `<!-- lighthouse:<app> -->`, so the three deploys never
overwrite each other.
