# Architecture ledger

> Template-product documentation — removed from your copy by the bootstrap de-template step.

Why each piece of this repository exists, and what it costs to keep. A component that can't justify its row here gets removed (see [design principles](design-principles.md)).

## Ledger

| Component | Purpose | Maintenance cost |
| --- | --- | --- |
| `AGENTS.md` | Canonical agent/contributor contract; hub of the pointer files | Update when conventions change; index checked by `make check` |
| `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` | Per-agent entry points (≤10 lines each) | Near zero — pointers only |
| `skills/` (15 modules) | On-demand knowledge for humans + agents | Content reviews; consistency enforced by `scripts/check-skills.sh` |
| `.github/PROJECT_FIELDS.md` | Metadata single-home authority map | Update only when taxonomy changes (rare, ADR-worthy) |
| `.github/labels.yml` | Labels as code; bootstrap re-run = sync; carries the commented-out coarse-Type fallback (ADR-0006) | Edit alongside label changes; `FORM_MANAGED_TYPES` in `scripts/issue-labeler.js` must match (`scripts/check-label-forms.sh` enforces), and the commented block must stay commented |
| `.github/ISSUE_TEMPLATE/` (3 forms) | Set native types; feed the labeler | Area/Priority/Subtype options must match `labels.yml` — `scripts/check-label-forms.sh` fails `make check` until they do |
| `.github/PULL_REQUEST_TEMPLATE.md` | Validation ladder + RISK convention at point of use | Near zero |
| `.github/workflows/ci.yml` | L0 gate; lints the PR itself (`scripts/pr-lint.js`), installs tools via `make ci-tools`, runs `make ci-pr`. The only required status check — see its header before touching `on:` or `runs-on:` | SHA-pin bumps via Dependabot |
| `.github/workflows/issue-labeler.yml` | Thin caller: checkout + `require('scripts/issue-labeler.js')` (ADR-0008) | Two action SHA pins via Dependabot; no adopter values |
| `scripts/issue-labeler.js` (+ `.test.js`) | Form selections → labels (single-home preserving); `area:*` allowlist read from the checked-out `labels.yml` | `ALLOWED_PRIORITIES` / `ALLOWED_SUBTYPES` must match the forms — checked by `scripts/check-label-forms.sh`; behaviour pinned by its test via `make check` |
| `scripts/tracking-issue.js` (+ `.test.js`) | Opens, updates or closes one bot-authored issue per scheduled check from the check job's result and output | Behaviour pinned by its test via `make check`; callers pass the fixed title |
| `scripts/keep-report.js` (+ `.test.js`) | `make keep-report`: passes a check job's log to its report job as a step output, capped to fit an environment variable | Behaviour pinned by its test via `make check` |
| `scripts/dependabot-stuck.js` (+ `.test.js`) | Lists Dependabot pull requests whose auto-merge waited more than `stuckAfterDays`; reports through `tracking-issue.js` | Behaviour pinned by its test via `make check` |
| `.github/workflows/dependabot.yml` | Thin caller for Dependabot PRs: mints a repository-scoped GitHub App token, reads `dependabot/fetch-metadata` with alert lookup, checks out the default branch, `require('scripts/dependabot-policy.js')` (ADR-0008). Hard-coded `ubuntu-slim`; a no-op without the App's Dependabot secrets | Action SHA pins via Dependabot; no adopter values — they live in `scripts/dependabot-policy.extra.json`. Setup: `docs/setup/dependabot.md` |
| `scripts/dependabot-policy.js` (+ `.test.js`, `.extra.json`) | Fail-closed update policy: approve and auto-merge only patch and minor (≥1.0) updates it can fully classify; hold everything else with a comment; a production major also gets a tracking issue. Never closes a PR | Adopter hold rules and labels in `.extra.json` (validated; an unknown key stops the job); behaviour pinned by its test via `make check` |
| `scripts/pr-lint.js` (+ `.test.js`) | Fails the required `ci` check when a PR's branch is not `<type>/<issue#>-<slug>` or the PR does not close exactly one open issue here, the branch's — read from GitHub's `closingIssuesReferences` for the body (sidebar links excluded), never parsed from Markdown; bot PRs exempt by author or the `autorelease: pending` label | `TYPES` must equal the list in `AGENTS.md`'s Branch step — its test asserts it; behaviour pinned via `make check` |
| `.github/workflows/maintenance.yml` | Weekly drift detectors: external link check + CI tool version check; keeps one tracking issue open while they find drift (`scripts/tracking-issue.js`) | Near zero |
| `.github/workflows/vuln-scan.yml` | Opt-in daily grype scan of the SBOMs or images in the Makefile's `VULN_SCAN_TARGETS`; keeps one tracking issue open on High or Critical findings (`scripts/tracking-issue.js`) | Near zero; no-op until `VULN_SCAN_TARGETS` is set; grype pin watched by `make check-tool-versions` |
| `.github/workflows/dependabot-stuck.yml` | Thin caller, daily: `require('scripts/dependabot-stuck.js')` (ADR-0008) | Two action SHA pins via Dependabot; no adopter values |
| `.github/workflows/release-please.yml` + configs | Human-gated release automation (ADR-0002) | Action SHA bumps; `initial-version` pins adopters' first release and is inert afterwards |
| `.github/rulesets/main-branch.json` | Importable branch protection (PR + green `ci` required) | Near zero |
| `.github/rulesets/release-tags.json` | Importable tag protection: `v*` release tags are never moved or deleted | Near zero |
| `LICENSE` | The template's own licence (MIT); bootstrap phase 9 replaces it with the adopter's choice and moves upstream attribution to `NOTICE` | Near zero — the holder line is asserted against `bootstrap.sh`'s constants by `scripts/check-license-marker.sh` |
| `Makefile` | The only executable contract; adopter customization point | Grows with adopter stack, not with the template |
| `scripts/bootstrap.sh` | Applies everything a template can't ship as files; idempotent sync | Highest-cost component — E2E-verified each release (below) |
| `scripts/check-*.sh` | Self-consistency: skills index, local-md hygiene, licence marker, label values repeated in forms and the labeler, the `scripts/*.test.js` suites | Near zero |
| `scripts/install-ci-tools.sh` | Checksum-verified CI tool installs; single home for all six tool version pins, shared by `ci.yml` and `maintenance.yml` via `make ci-tools`; bounds `RUNNER_LABELS` to linux x86_64 | Hand-bump a pin when the drift check flags it |
| `scripts/check-tool-versions.sh` | Diffs those pins, plus any adopter rows in the optional `scripts/tool-pins.extra`, against upstream weekly and fails on drift — Dependabot cannot see them, so nothing else would | Near zero; add a row when a kit tool is added (adopter tools go in `tool-pins.extra`) |
| `docs/adr/` | Decision records; the "why" layer | Grows slowly by trigger criteria |
| `docs/setup/` | Bootstrap, licensing and runner-selection reference, plus manual fallbacks | Update alongside `bootstrap.sh` and the workflows |
| `docs/template/` | Template-product meta (this dir); deleted on adoption | Only exists upstream |

## Release exit checklist (template releases)

Before merging a release PR:

1. `make verify` green locally; CI green on `main`.
2. Scratch-repo E2E: create a repo from the template (`gh repo create <scratch> --template ...`), run `scripts/bootstrap.sh --dry-run` then live, re-run to confirm idempotence, run the de-template phase, open one issue per form (native type + labels land), open a trivial PR (CI runs, ruleset enforces), then delete the scratch repo.
3. Phase 6 security matrix — needs **two** scratch repos, one public and one private. Public: accept the prompts, then assert via `gh api repos/<owner>/<scratch> --jq '.security_and_analysis'` that secret scanning and push protection are on, and re-run to confirm zero further writes. Private: assert the phase issues **zero** PATCH calls for secret scanning and that `security_and_analysis.secret_scanning.status` is unchanged — that is the no-spend guarantee, and it is the only check that proves it.
4. Private-info sweep: `grep -riE '<maintainer personal strings>' .` returns nothing (see release-management skill).
5. Merge release PR (human), then add the hand-written TLDR to the GitHub Release.
