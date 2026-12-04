// SPDX-License-Identifier: MIT
'use strict';
// dependabot-stuck.test.js — exercises scripts/dependabot-stuck.js under plain
// node. Run by scripts/check-node-tests.sh from `make check`. GitHub is a stub
// serving GraphQL pages and recording issue writes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const S = require('./dependabot-stuck.js');

const NOW = Date.parse('2026-03-10T12:00:00Z');
const daysAgo = (d) => new Date(NOW - d * 24 * 60 * 60 * 1000).toISOString();
const pr = (over = {}) => ({
  number: 1,
  title: 'chore(deps): bump requests from 2.31.0 to 2.32.0',
  url: 'https://github.com/o/r/pull/1',
  mergeStateStatus: 'BLOCKED',
  author: { login: 'dependabot' },
  autoMergeRequest: { enabledAt: daysAgo(5) },
  ...over,
});

test('only Dependabot pull requests with auto-merge on longer than N days are stuck', () => {
  const list = S.stuck(
    [
      pr({ number: 1 }),
      pr({ number: 2, autoMergeRequest: { enabledAt: daysAgo(2) } }),
      pr({ number: 3, autoMergeRequest: null }),
      pr({ number: 4, author: { login: 'someone' } }),
      pr({ number: 5, author: { login: 'dependabot[bot]' }, autoMergeRequest: { enabledAt: daysAgo(9) } }),
    ],
    NOW,
    3,
  );
  assert.deepEqual(list.map((p) => [p.number, p.waitingDays]), [[5, 9], [1, 5]]);
});

test('exactly N days is not yet stuck; any time past it is', () => {
  assert.equal(S.stuck([pr({ autoMergeRequest: { enabledAt: daysAgo(3) } })], NOW, 3).length, 0);
  const late = S.stuck([pr({ autoMergeRequest: { enabledAt: daysAgo(3.5) } })], NOW, 3);
  assert.deepEqual(late.map((p) => p.waitingDays), [3.5]);
});

test('the report names each pull request, how long it waited and why', () => {
  const text = S.report(S.stuck([pr(), pr({ number: 2, mergeStateStatus: 'UNSTABLE' }), pr({ number: 3, mergeStateStatus: 'CLEAN' })], NOW, 3), 3);
  assert.match(text, /#1 chore\(deps\): bump requests/);
  assert.match(text, /waiting 5 days; a required review or check is missing/);
  assert.match(text, /waiting 5 days; a check is failing/);
  assert.match(text, /waiting 5 days; CLEAN/);
});

function stub(pages, issues = []) {
  const writes = [];
  const rec = (name) => async (args) => {
    writes.push({ name, args });
    return { data: {} };
  };
  let call = 0;
  const github = {
    graphql: async (_q, vars) => {
      const page = pages[call++];
      assert.equal(vars.cursor, call === 1 ? null : `c${call - 1}`);
      return { repository: { pullRequests: page } };
    },
    paginate: async () => issues,
    rest: { issues: { listForRepo: () => {}, create: rec('create'), update: rec('update'), createComment: rec('comment') } },
  };
  return { github, writes };
}

const page = (nodes, next) => ({ nodes, pageInfo: { hasNextPage: Boolean(next), endCursor: next || null } });
const context = { repo: { owner: 'o', repo: 'r' }, serverUrl: 'https://github.com', runId: 3 };
const core = { info: () => {} };

test('run() follows every page and opens the issue when something is stuck', async () => {
  const s = stub([page([pr({ autoMergeRequest: { enabledAt: daysAgo(1) } })], 'c1'), page([pr({ number: 8 })])]);
  assert.equal(await S.run({ github: s.github, context, core, now: NOW }), 'opened');
  assert.equal(s.writes[0].args.title, S.TITLE);
  assert.match(s.writes[0].args.body, /#8 /);
  assert.doesNotMatch(s.writes[0].args.body, /#1 /);
});

test('run() closes the issue when nothing is stuck', async () => {
  const open = { number: 4, title: S.TITLE, body: '', user: { login: 'github-actions[bot]' } };
  const s = stub([page([])], [open]);
  assert.equal(await S.run({ github: s.github, context, core, now: NOW }), 'closed');
  assert.deepEqual(s.writes.map((w) => w.name), ['comment', 'update']);
});
