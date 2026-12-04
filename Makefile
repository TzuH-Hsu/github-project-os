# GitHub Project OS - make-target contract: CI workflows call these targets
# and never contain logic of their own. L0 = lint (lint-docs, lint-actions,
# lint-secrets, check). L1 = test. verify = L0+L1 (canonical pre-PR gate).
# maintenance = lint-docs-external + check-tool-versions, the weekly drift
# detectors. It runs both and aggregates their exit status, so the workflow step
# stays a bare `make maintenance` and the job's combined failure behaviour is
# reproducible locally. All three are intentionally excluded from
# lint/verify/ci-pr: they make external network calls, and CI-PR stays offline.
# CHANGELOG.md is excluded from markdownlint: release-please generates it.
# Customize tool invocations HERE, not in .github/workflows/*.

SHELL := /usr/bin/env bash
.PHONY: help lint-docs lint-docs-external lint-actions lint-secrets check lint test verify ci-pr ci-tools check-tool-versions maintenance keep-report scan-vulns scan-vulns-enabled

.DEFAULT_GOAL := help

help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage: make \033[36m<target>\033[0m\n\n"} \
	/^[a-zA-Z0-9_-]+:.*##/ { printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2 }' \
	$(MAKEFILE_LIST)
	@echo ""

lint-docs: ## Lint markdown and YAML, check internal links
	@command -v markdownlint-cli2 >/dev/null 2>&1 || { echo "install: npm install -g markdownlint-cli2"; exit 1; }
	@command -v yamllint >/dev/null 2>&1 || { echo "install: brew install yamllint (or pip install yamllint)"; exit 1; }
	@command -v lychee >/dev/null 2>&1 || { echo "install: brew install lychee"; exit 1; }
	markdownlint-cli2 '**/*.md' '#node_modules' '#CHANGELOG.md'
	yamllint .
	lychee --offline --no-progress -- './**/*.md'

lint-docs-external: ## Full external link check (weekly maintenance workflow; not run in CI-PR)
	@command -v lychee >/dev/null 2>&1 || { echo "install: brew install lychee"; exit 1; }
	lychee --config lychee.toml --no-progress -- './**/*.md'

lint-actions: ## Lint GitHub Actions workflows
	@command -v actionlint >/dev/null 2>&1 || { echo "install: brew install actionlint"; exit 1; }
	actionlint

lint-secrets: ## Scan for committed secrets
	@command -v gitleaks >/dev/null 2>&1 || { echo "install: brew install gitleaks"; exit 1; }
	gitleaks detect --no-banner

check: ## Run repo self-consistency scripts (skips scripts not yet added)
	@if [ -x scripts/check-skills.sh ]; then scripts/check-skills.sh; else echo "skip: scripts/check-skills.sh not present yet"; fi
	@if [ -x scripts/check-local-md.sh ]; then scripts/check-local-md.sh; else echo "skip: scripts/check-local-md.sh not present yet"; fi
	@if [ -x scripts/check-license-marker.sh ]; then scripts/check-license-marker.sh; else echo "skip: scripts/check-license-marker.sh not present yet"; fi
	@if [ -x scripts/check-label-forms.sh ]; then scripts/check-label-forms.sh; else echo "skip: scripts/check-label-forms.sh not present yet"; fi
	@if [ -x scripts/check-node-tests.sh ]; then scripts/check-node-tests.sh; else echo "skip: scripts/check-node-tests.sh not present yet"; fi

lint: lint-docs lint-actions lint-secrets check ## L0 - aggregate all lint/consistency checks

test: ## L1 - placeholder test suite (adopters wire real tests here)
	@echo "============================================================"
	@echo " NOTICE: 'test' is a placeholder. No test suite is wired up."
	@echo " Adopters: edit the 'test' target in this Makefile to run"
	@echo " your unit tests (e.g. npm test, pytest, go test ./...)."
	@echo "============================================================"

verify: lint test ## L0+L1 - canonical local pre-PR gate

ci-pr: verify ## Alias of verify; what ci.yml runs

ci-tools: ## Install pinned CI tools (CI only) - TOOLS="actionlint gitleaks lychee"
	@test -n "$(TOOLS)" || { echo 'usage: make ci-tools TOOLS="actionlint gitleaks lychee"'; exit 1; }
	scripts/install-ci-tools.sh $(TOOLS)

keep-report: ## (CI) Pass LOG=<file> to the next job as step output NAME=<name>, capped to fit an env var
	@test -n "$(NAME)" && test -n "$(LOG)" || { echo 'usage: make keep-report NAME=report LOG=<file>'; exit 1; }
	node scripts/keep-report.js "$(NAME)" "$(LOG)"

# --- Vulnerability scan (issue #124) -----------------------------------------
# Opt-in. Dependabot alerts cover manifests, not the OS packages and binaries
# inside a shipped image. List what the daily vuln-scan workflow scans, as
# grype inputs, for example:
#
#   VULN_SCAN_TARGETS := sbom:dist/backend.spdx.json registry:ghcr.io/<owner>/<repo>/web:latest
#
# Empty (the default): the workflow installs nothing and reports nothing. The
# workflow can read this repository's own GHCR packages (packages: read). A
# .grype.yaml at the repository root is read by grype: ignore rules (each
# with a reason) or `only-fixed: true` go there, not here.
VULN_SCAN_TARGETS ?=
VULN_SCAN_FAIL_ON := high

scan-vulns-enabled: ## Print true when VULN_SCAN_TARGETS lists something (the vuln-scan workflow asks first)
	@if [ -n "$(strip $(VULN_SCAN_TARGETS))" ]; then echo true; else echo false; fi

scan-vulns: ## grype-scan VULN_SCAN_TARGETS; fails on High or Critical (daily vuln-scan workflow; network; not in verify)
	@if [ -z "$(strip $(VULN_SCAN_TARGETS))" ]; then echo "skip: VULN_SCAN_TARGETS is empty (opt-in, see Makefile)"; exit 0; fi; \
	command -v grype >/dev/null 2>&1 || { echo "install: brew install grype"; exit 1; }; \
	rc=0; for target in $(VULN_SCAN_TARGETS); do \
		echo "== $$target"; \
		grype "$$target" --fail-on $(VULN_SCAN_FAIL_ON) --output table || rc=1; \
	done; exit $$rc

check-tool-versions: ## Compare CI tool pins against upstream (weekly maintenance; makes network calls)
	scripts/check-tool-versions.sh

maintenance: ## Everything the weekly maintenance workflow runs (network; not in verify)
	@rc=0; \
	$(MAKE) --no-print-directory lint-docs-external || rc=1; \
	$(MAKE) --no-print-directory check-tool-versions || rc=1; \
	exit $$rc
