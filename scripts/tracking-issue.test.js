// SPDX-License-Identifier: MIT
'use strict';
// tracking-issue.test.js — exercises scripts/tracking-issue.js under plain
// node. Run by scripts/check-node-tests.sh from `make check`. GitHub is a
// recording stub holding a list of issues.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const T = require('./tracking-issue.js');

const REPO = { owner: 'o', repo: 'r' };
const TITLE = 'Scheduled maintenance check is failing';
const RUN = 'https://github.com/o/r/actions/runs/42';

function stub(issues = []) {
  const calls = [];
  const rec = (name) => async (args) => {
    calls.push({ name, args });
    return { data: {} };
  };
  const github = {
    paginate: async (_fn, args) => {
      calls.push({ name: 'list', args });
      return issues;
    },
    rest: {
      issues: {
        listForRepo: () => {},
        create: rec('create'),
        update: rec('update'),
        createComment: rec('comment'),
      },
    },
  };
  return { github, calls, writes: () => calls.filter((c) => c.name !== 'list') };
}

const issue = (over = {}) => ({ number: 7, title: TITLE, body: '', user: { login: T.BOT_LOGIN }, ...over });
const sync = (github, over = {}) =>
  T.sync({ github, repo: REPO, title: TITLE, outcome: 'failure', report: 'lychee: 1 error', runUrl: RUN, ...over });

test('a failure with no open issue opens one with the report fenced', async () => {
  const s = stub();
  assert.equal(await sync(s.github), 'opened');
  const [c] = s.writes();
  assert.equal(c.name, 'create');
  assert.equal(c.args.title, TITLE);
  assert.match(c.args.body, /```\nlychee: 1 error\n```/);
  assert.match(c.args.body, /actions\/runs\/42/);
});

test('it only looks at open issues the bot opened', async () => {
  const s = stub();
  await sync(s.github);
  assert.deepEqual(s.calls[0].args, { ...REPO, state: 'open', creator: T.BOT_LOGIN, per_page: 100 });
});

test('a failure updates the open issue when the report changed', async () => {
  const s = stub([issue({ body: 'old' })]);
  assert.equal(await sync(s.github), 'updated');
  const [c] = s.writes();
  assert.equal(c.name, 'update');
  assert.equal(c.args.issue_number, 7);
  assert.equal(c.args.state, undefined);
});

test('the same report from a later run leaves the issue alone', async () => {
  const before = T.body({ report: 'lychee: 1 error', runUrl: 'https://github.com/o/r/actions/runs/41' });
  const s = stub([issue({ body: before })]);
  assert.equal(await sync(s.github), 'unchanged');
  assert.equal(s.writes().length, 0);
});

test('a success closes the open issue with a comment', async () => {
  const s = stub([issue()]);
  assert.equal(await sync(s.github, { outcome: 'success' }), 'closed');
  const [comment, close] = s.writes();
  assert.equal(comment.name, 'comment');
  assert.match(comment.args.body, /green again/);
  assert.equal(close.args.state, 'closed');
  assert.equal(close.args.state_reason, 'completed');
});

test('a success with nothing open does nothing', async () => {
  const s = stub();
  assert.equal(await sync(s.github, { outcome: 'success' }), 'none');
  assert.equal(s.writes().length, 0);
});

test('an issue a person opened with the same title is never touched', async () => {
  const human = issue({ user: { login: 'someone' } });
  const s = stub([human]);
  assert.equal(await sync(s.github, { outcome: 'success' }), 'none');
  assert.equal(await sync(s.github), 'opened');
  assert.deepEqual(s.writes().map((c) => c.name), ['create']);
});

test('a pull request with the same title is not the issue', async () => {
  const s = stub([issue({ pull_request: {} })]);
  assert.equal(await sync(s.github), 'opened');
});

test('a cancelled or skipped check changes nothing', async () => {
  for (const outcome of ['cancelled', 'skipped', '']) {
    const s = stub([issue()]);
    assert.equal(await sync(s.github, { outcome }), 'none');
    assert.equal(s.writes().length, 0);
  }
});

test('an empty title is an error, not a search for every bot issue', async () => {
  await assert.rejects(sync(stub().github, { title: '' }), /TRACKING_TITLE/);
});

test('no output says the job stopped before the check ran', () => {
  assert.match(T.body({ report: '  \n', runUrl: RUN }), /produced no output/);
});

test('the report cannot close its own fence', () => {
  const b = T.body({ report: 'a ```` b', runUrl: RUN });
  assert.match(b, /^`````\na ```` b\n`````$/m);
});

test('colour codes are stripped and a long report is cut to fit', () => {
  assert.equal(T.truncate('\u001b[31mred\u001b[0m'), 'red');
  const long = T.truncate('x'.repeat(T.MAX_REPORT_CHARS + 5));
  assert.ok(long.length < T.MAX_REPORT_CHARS + 100);
  assert.match(long, /truncated: 5 more characters/);
});

test('run() reads its inputs from the environment', async () => {
  const s = stub();
  const saved = { ...process.env };
  Object.assign(process.env, { TRACKING_TITLE: ` ${TITLE} `, TRACKING_OUTCOME: 'failure', TRACKING_REPORT: 'drift' });
  try {
    const info = [];
    const did = await T.run({
      github: s.github,
      context: { repo: REPO, serverUrl: 'https://github.com', runId: 9 },
      core: { info: (m) => info.push(m) },
    });
    assert.equal(did, 'opened');
    assert.equal(s.writes()[0].args.title, TITLE);
    assert.match(s.writes()[0].args.body, /actions\/runs\/9/);
    assert.deepEqual(info, ['tracking-issue: opened']);
  } finally {
    process.env = saved;
  }
});
