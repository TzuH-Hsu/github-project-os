// SPDX-License-Identifier: MIT
'use strict';
// tracking-issue.js — one issue per recurring problem, kept in step with the
// scheduled check that watches it (ADR-0008).
//
// A scheduled job that only turns red emails whoever last edited its cron
// line, and nobody triages it. Instead, a scheduled workflow's report job
// calls run() through actions/github-script after its check job:
//
//   failing  -> open the issue, or update the open one's body when it changed
//   passing  -> close the open issue with a comment linking the green run
//
// The issue is found by its exact, fixed title AND its author being this
// workflow's bot, so an issue a person opened with the same title is never
// edited or closed. One title per check: the caller passes it.
//
// Inputs come from the environment of the github-script step, never from
// expression interpolation into the script:
//
//   TRACKING_TITLE    the fixed issue title
//   TRACKING_OUTCOME  "failure" or "success" (the check job's result);
//                     anything else (cancelled, skipped) changes nothing
//   TRACKING_REPORT   the check's output; may be empty when the job died
//                     before it produced any
//
// The report is untrusted text (it quotes URLs and versions from the
// internet). It is only ever placed inside a fenced block in an issue body,
// never run, and is truncated to fit GitHub's body limit.

// GitHub rejects issue bodies over 65,536 characters; leave room for the
// header and the fences.
const MAX_REPORT_CHARS = 60000;
const BOT_LOGIN = 'github-actions[bot]';
// Terminal colour codes some tools print even without a TTY.
const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;

function truncate(report) {
  const text = report.replace(ANSI, '').trimEnd();
  if (text.length <= MAX_REPORT_CHARS) return text;
  return `${text.slice(0, MAX_REPORT_CHARS)}\n… truncated: ${text.length - MAX_REPORT_CHARS} more characters in the run log`;
}

// A fence one backtick longer than the longest backtick run in the text, so
// the report can never close its own block.
function fence(text) {
  const longest = Math.max(2, ...(text.match(/`+/g) || []).map((run) => run.length));
  return '`'.repeat(longest + 1);
}

function body({ report, runUrl }) {
  const text = truncate(report || '');
  const lines = [
    `The scheduled check failed in [this run](${runUrl}).`,
    '',
    'The workflow opens and updates this issue, and closes it when the check is green again: fix what it lists rather than editing it.',
    '',
  ];
  if (text) {
    const f = fence(text);
    lines.push(f, text, f);
  } else {
    lines.push('The check produced no output: the job stopped before it ran. See the run log.');
  }
  return `${lines.join('\n')}\n`;
}

async function findOpen(github, { owner, repo }, title) {
  const issues = await github.paginate(github.rest.issues.listForRepo, {
    owner,
    repo,
    state: 'open',
    creator: BOT_LOGIN,
    per_page: 100,
  });
  // listForRepo also returns pull requests; those carry a pull_request key.
  return issues.find((i) => !i.pull_request && i.title === title && i.user?.login === BOT_LOGIN);
}

// A run that finds the same problem must not rewrite the issue (and notify
// its subscribers) every time: compare bodies without the run link.
const withoutRunLink = (s) => (s || '').replace(/\]\([^)]*\/actions\/runs\/[^)]*\)/g, '](run)');

// Returns what it did: 'opened' | 'updated' | 'unchanged' | 'closed' | 'none'.
async function sync({ github, repo, title, outcome, report, runUrl }) {
  if (!title) throw new Error('tracking-issue: TRACKING_TITLE is empty');
  if (outcome !== 'failure' && outcome !== 'success') return 'none';
  const open = await findOpen(github, repo, title);

  if (outcome === 'success') {
    if (!open) return 'none';
    await github.rest.issues.createComment({
      ...repo,
      issue_number: open.number,
      body: `The check is green again in [this run](${runUrl}); closing.`,
    });
    await github.rest.issues.update({ ...repo, issue_number: open.number, state: 'closed', state_reason: 'completed' });
    return 'closed';
  }

  const text = body({ report, runUrl });
  if (!open) {
    await github.rest.issues.create({ ...repo, title, body: text });
    return 'opened';
  }
  if (withoutRunLink(open.body) === withoutRunLink(text)) return 'unchanged';
  await github.rest.issues.update({ ...repo, issue_number: open.number, body: text });
  return 'updated';
}

async function run({ github, context, core }) {
  const runUrl = `${context.serverUrl}/${context.repo.owner}/${context.repo.repo}/actions/runs/${context.runId}`;
  const did = await sync({
    github,
    repo: context.repo,
    title: (process.env.TRACKING_TITLE || '').trim(),
    outcome: (process.env.TRACKING_OUTCOME || '').trim(),
    report: process.env.TRACKING_REPORT || '',
    runUrl,
  });
  core.info(`tracking-issue: ${did}`);
  return did;
}

module.exports = { run, sync, body, fence, truncate, MAX_REPORT_CHARS, BOT_LOGIN };
