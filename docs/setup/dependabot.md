# Dependabot policy: App-approved auto-merge

`.github/workflows/dependabot.yml` runs on every Dependabot pull request and applies the policy in `scripts/dependabot-policy.js`. It is opt-in: until the two Dependabot secrets below exist, it logs a notice and does nothing.

## What it does

| The update | What happens |
| --- | --- |
| patch | approved by the App, squash auto-merge enabled |
| minor, previous version 1.0 or later | approved by the App, squash auto-merge enabled |
| minor below 1.0 of a non-development dependency | held |
| major of a production dependency | held, and a tracking issue `Upgrade <dependency> to <major>.x` is opened or updated |
| major of a development dependency or a GitHub Action | held |
| a security fix that needs a major | held |
| a third-party GitHub Action (owner other than `actions`, `github`, `dependabot`), any update | held |
| maintainers changed, a field missing or unknown, anything else | held |
| matches a hold rule in `scripts/dependabot-policy.extra.json` | held |

A grouped pull request is automatic only when every dependency in it is. "Held" means: auto-merge is turned off if an earlier run enabled it, the policy comment on the pull request says why, and your hold labels are added. **The workflow never closes a pull request.** Auto-merge still waits for your ruleset — required checks, approvals, resolved threads — and is pinned to the head commit it approved.

Security fixes are recognised through `dependabot/fetch-metadata`'s alert lookup, which needs the App token. A security patch or minor follows the normal rules, so it merges as fast as your checks allow.

## Why a GitHub App

- A merge made with `GITHUB_TOKEN` starts no new workflow run: the merged commit gets no `push` CI run, and push-triggered automation such as release-please does not update. A merge enabled by an App does.
- The alert lookup needs an App token (or a personal access token, which this template does not use).
- The approval comes from the App, so the repository setting that lets workflows approve pull requests can stay off.

## 1. Create the App

Your account → Settings → Developer settings → GitHub Apps → **New GitHub App**.

| Field | Value |
| --- | --- |
| Name | anything; it is shown on every pull request it approves |
| Homepage URL | your profile or the repository |
| Webhook → Active | **off** — the workflow mints tokens itself, no events are needed |
| Where can this GitHub App be installed? | **Only on this account** |

Repository permissions (leave everything else at *No access*):

| Permission | Access | Used for |
| --- | --- | --- |
| Contents | Read and write | merging |
| Pull requests | Read and write | approve, auto-merge, the policy comment, hold labels |
| Issues | Read and write | tracking issues for production majors |
| Workflows | Read and write | merging an update that changes `.github/workflows/` (GitHub refuses it otherwise) |
| Dependabot alerts | Read-only | the alert lookup |
| Metadata | Read-only | mandatory |

Then, on the App's page: note the **Client ID**, and under *Private keys* generate a key (a `.pem` file is downloaded).

## 2. Install it

App page → **Install App** → your account → **Only select repositories**, and pick the repositories that run this workflow. The installation is the hard limit on what a leaked key can reach; the workflow additionally scopes each token to the repository it runs in.

## 3. Store the credentials as Dependabot secrets

Workflows that Dependabot triggers can read **Dependabot** secrets only, and nothing else can read those — not Actions workflows on other branches, not forks. In each repository:

```bash
gh secret set DEPBOT_APP_CLIENT_ID --app dependabot -R <owner>/<repo> --body '<client id>'
gh secret set DEPBOT_APP_PRIVATE_KEY --app dependabot -R <owner>/<repo> < path/to/key.pem
```

Keep the key in a password manager and delete the downloaded file. Rotate it yearly: generate a new key, update the secret, delete the old key on the App page.

## 4. Repository values

`scripts/dependabot-policy.extra.json` holds what differs per repository. The template ships it empty. Every key is optional, and an unknown key or malformed rule stops the job — a typo must not silently match nothing.

```json
{
  "hold": [
    { "ecosystem": "npm_and_yarn", "directory": "/web", "updateTypes": ["minor"], "reason": "frontend minors wait for visual regression tests" },
    { "dependency": "postgres", "reason": "data-layer image, upgraded by hand with a backup" },
    { "dependency": "@types/*" }
  ],
  "holdLabels": ["needs-decision"],
  "issueLabels": ["type:chore"]
}
```

- `hold`: a rule matches when every key it sets matches. `ecosystem` and `directory` are Dependabot's values (`npm_and_yarn`, `pip`, `docker`, `github_actions`, …; `/web`); `dependency` is an exact name, or a prefix when it ends in `*`; `updateTypes` lists `patch`, `minor`, `major`. A rule must set at least one of those four.
- `holdLabels`: added to a held pull request and removed when a later run approves it.
- `issueLabels`: put on new tracking issues.

Declare these labels in `.github/labels.yml`: the API creates a missing label on first use, and `scripts/bootstrap.sh` prunes undeclared ones.

## 5. Recommended `dependabot.yml` settings

The policy decides how an update merges, not when it is offered. Give upstream time to pull a bad release before the pull request exists:

```yaml
    cooldown:
      default-days: 7 # docker, docker-compose and github-actions read only this key
```

Security updates ignore `cooldown`. A cooldown covers the dependency being updated, not the transitive ones a lock file resolves at the same time; for those, set the package manager's own minimum release age (pnpm `minimumReleaseAge`, uv `exclude-newer`).

## Turning it off

Delete either secret — the workflow becomes a no-op on the next pull request. To remove it entirely, delete the workflow, the three `scripts/dependabot-policy.*` files, and the App's installation on that repository.
