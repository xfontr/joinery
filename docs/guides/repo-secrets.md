# 🔑 Provisioning the repo secrets

Five GitHub Actions secrets nothing in the repo provisions. A missing one rarely names itself, so
read the symptom column first.

## The secrets

| Secret | Used by | Token | Symptom when missing |
| --- | --- | --- | --- |
| `PROJECTS_TOKEN` | [`pr-metadata.yml`](../../.github/workflows/pr-metadata.yml) | Classic PAT, `repo` + `project` | The workflow fails on the first PR with `gh`'s "set the GH_TOKEN environment variable" error |
| `RELEASE_TOKEN` | [`release.yml`](../../.github/workflows/release.yml) push of the release commit and tags | Classic PAT, `repo`, on an account in the `master` ruleset's bypass list | The release commit and tags build, then `nx release`'s push is rejected with "Changes must be made through a pull request" and no GitHub Release is created |
| `NETLIFY_AUTH_TOKEN` | [`deploy-huella-legal.yml`](../../.github/workflows/deploy-huella-legal.yml), [`deploy-alba-tomico.yml`](../../.github/workflows/deploy-alba-tomico.yml), [`deploy-marina-roustan.yml`](../../.github/workflows/deploy-marina-roustan.yml) | Netlify personal access token, on an account with deploy rights on every Netlify project | A push to `master` fails at the Netlify CLI steps without deploying, and every PR passes with a "no Netlify token" notice instead of a preview |
| `ALBA_TOMICO_NETLIFY_BUILD_HOOK` | Nothing in CI; it is the URL ImageKit's upload webhook calls | The `alba-tomico` Netlify project's `ImageKit upload` build hook | Nothing fails: an upload to ImageKit just stops reaching a deploy until the next push |
| `COPILOT_GITHUB_TOKEN` | [`pr-docs-review.yml`](../../.github/workflows/pr-docs-review.yml) | Fine-grained PAT, account permission **Copilot Requests** | The advisory review is skipped; it is not a required check |

Set each with (reads the value from stdin, so it stays out of shell history):

```sh
gh secret set <NAME> --repo <owner>/<repo>
```

Then re-run the failed workflow run.

## Notes per token

| Secret | Note |
| --- | --- |
| `PROJECTS_TOKEN` | `GITHUB_TOKEN` never has the `project` scope Projects v2 needs. [Classic token](https://github.com/settings/tokens) |
| `RELEASE_TOKEN` | Must belong to an account on the `master` ruleset's bypass list (an admin today) |
| `NETLIFY_AUTH_TOKEN` | Netlify → User settings → Applications → Personal access tokens. Set an expiry and rotate before it. `NETLIFY_SITE_ID`, `ALBA_TOMICO_NETLIFY_SITE_ID` and `MARINA_ROUSTAN_NETLIFY_SITE_ID` are repo *variables* |
| `ALBA_TOMICO_NETLIFY_BUILD_HOOK` | Netlify → `alba-tomico` → Project configuration → Build & deploy → Build hooks. A secret only so the URL is kept somewhere; GitHub can't show it back, so copy it from Netlify |
| `COPILOT_GITHUB_TOKEN` | [Fine-grained token](https://github.com/settings/personal-access-tokens/new), the owner's personal account as resource owner, **Copilot Requests** account permission. Spends the owner's Copilot credits |
