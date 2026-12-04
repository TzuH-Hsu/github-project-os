// SPDX-License-Identifier: MIT
'use strict';
// dependabot-stuck.js — the logic behind .github/workflows/dependabot-stuck.yml
// (issue #125, ADR-0008).
//
// Auto-merge waits silently: on an unresolved review thread, a failing or
// missing check, a branch that is behind. A Dependabot update held up that way
// is invisible until someone browses the pull request list. Once a day this
// lists the open Dependabot pull requests whose auto-merge has been on for more
// than `stuckAfterDays` (scripts/dependabot-policy.extra.json, default 3) and
// keeps one issue in step through scripts/tracking-issue.js: open or updated
// while the list is non-empty, closed when it is empty.
//
// Pull request titles are untrusted text; they only ever reach the issue
// inside tracking-issue.js's fenced report.

const path = require('path');
const { readExtra } = require('./dependabot-policy.js');
const tracking = require('./tracking-issue.js');

const TITLE = 'Dependabot pull requests are stuck in auto-merge';
const DAY_MS = 24 * 60 * 60 * 1000;
// GraphQL names the Dependabot app `dependabot`; REST says `dependabot[bot]`.
const DEPENDABOT_LOGINS = ['dependabot', 'dependabot[bot]'];

const QUERY = `
  query($owner: String!, $repo: String!, $cursor: String) {
    repository(owner: $owner, name: $repo) {
      pullRequests(states: OPEN, first: 100, after: $cursor, orderBy: {field: CREATED_AT, direction: ASC}) {
        pageInfo { hasNextPage endCursor }
        nodes {
          number
          title
          url
          mergeStateStatus
          author { login }
          autoMergeRequest { enabledAt }
        }
      }
    }
  }`;

async function openPullRequests(github, { owner, repo }) {
  const all = [];
  let cursor = null;
  do {
    const data = await github.graphql(QUERY, { owner, repo, cursor });
    const page = data.repository.pullRequests;
    all.push(...page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);
  return all;
}

// The Dependabot pull requests whose auto-merge was enabled more than `days`
// before `now`, longest-waiting first.
function stuck(pullRequests, now, days) {
  return pullRequests
    .filter((pr) => DEPENDABOT_LOGINS.includes(pr.author?.login) && pr.autoMergeRequest?.enabledAt)
    .map((pr) => ({ ...pr, waitedMs: now - Date.parse(pr.autoMergeRequest.enabledAt) }))
    // Compare the exact time waited; round only for the report.
    .filter((pr) => pr.waitedMs > days * DAY_MS)
    .sort((a, b) => b.waitedMs - a.waitedMs)
    .map((pr) => ({ ...pr, waitingDays: Math.floor((pr.waitedMs / DAY_MS) * 10) / 10 }));
}

// mergeStateStatus says why GitHub is not merging; the hint saves a click.
const WHY = {
  BEHIND: 'branch is behind its base',
  BLOCKED: 'a required review or check is missing',
  DIRTY: 'merge conflict',
  UNSTABLE: 'a check is failing',
  DRAFT: 'draft',
};

function report(list, days) {
  const lines = [`Auto-merge on for more than ${days} day(s) without merging:`, ''];
  for (const pr of list) {
    const why = WHY[pr.mergeStateStatus] || pr.mergeStateStatus || 'unknown';
    lines.push(`#${pr.number} ${pr.title}`, `  ${pr.url}`, `  waiting ${pr.waitingDays} days; ${why}`);
  }
  return lines.join('\n');
}

async function run({ github, context, core, now = Date.now() }) {
  const { stuckAfterDays } = readExtra(process.env.GITHUB_WORKSPACE || path.join(__dirname, '..'));
  const list = stuck(await openPullRequests(github, context.repo), now, stuckAfterDays);
  core.info(`dependabot-stuck: ${list.length} pull request(s) waiting more than ${stuckAfterDays} day(s)`);
  return tracking.sync({
    github,
    repo: context.repo,
    title: TITLE,
    outcome: list.length ? 'failure' : 'success',
    report: list.length ? report(list, stuckAfterDays) : '',
    runUrl: `${context.serverUrl}/${context.repo.owner}/${context.repo.repo}/actions/runs/${context.runId}`,
  });
}

module.exports = { run, stuck, report, openPullRequests, TITLE };
