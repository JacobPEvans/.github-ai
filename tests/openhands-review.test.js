const { expect, test } = require('bun:test');
const { chmodSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

const source = readFileSync('.github/workflows/openhands-review.yml', 'utf8');
const workflow = Bun.YAML.parse(source);
const call = (workflow.on ?? workflow[true]).workflow_call;
const { review, verdict } = workflow.jobs;
const run = review.steps.find((step) => step.name === 'Run the OpenHands review');

test('openhands-review defaults to the local capability on the agent pool', () => {
  expect(call.inputs.model.default).toBe('medium');
  expect(call.inputs.runner_label.default).toBe('review');
  expect(review['runs-on']).toBe("${{ inputs.runner_label || 'review' }}");
  expect(call.inputs.block.default).toBe(true);
  expect(Object.keys(call.secrets)).toEqual(['LLM_ROUTER_BASE_URL', 'LLM_ROUTER_API_KEY']);
});

test('openhands-review sends every model request to the router with the private key', () => {
  expect(run.env.LLM_MODEL).toBe('openai/${{ inputs.model }}');
  expect(run.env.LLM_BASE_URL).toBe('${{ secrets.LLM_ROUTER_BASE_URL }}');
  expect(run.env.LLM_API_KEY).toBe('${{ secrets.LLM_ROUTER_API_KEY }}');
  expect(source).not.toContain('OSS');
});

test('openhands-review enables uv caching on its self-hosted runner', () => {
  const setupUv = review.steps.find((step) => step.uses?.startsWith('astral-sh/setup-uv@'));

  expect(setupUv.with['enable-cache']).toBe(true);
});

test('openhands-review never gives a fork head the router key', () => {
  expect(workflow.permissions).toEqual({});
  expect(review.if).toContain('github.event.pull_request.head.repo.full_name == github.repository');
  for (const step of review.steps.filter((s) => s.uses?.startsWith('actions/checkout@'))) {
    expect(step.with['persist-credentials']).toBe(false);
  }
});

test('openhands-review pins every non-local action to a commit', () => {
  for (const job of Object.values(workflow.jobs)) {
    for (const step of job.steps.filter((s) => s.uses && !s.uses.startsWith('./'))) {
      expect(step.uses).toMatch(/@[0-9a-f]{40}$/);
    }
  }
});

test('the verdict job decides from the review on the head commit', () => {
  expect(verdict.needs).toBe('review');
  expect(verdict.permissions).toEqual({ contents: 'read', 'pull-requests': 'write' });
  const script = verdict.steps.find((step) => step.name === 'Read the OpenHands review on the head commit').run;
  expect(script).toContain('review-state.sh');
  expect(script).toContain('CHANGES_REQUESTED');
  expect(script).toContain('NONE');
});

test('the review job retries once when the agent ends without posting a review', () => {
  expect(run.run).toContain('for attempt in 1 2');
  expect(run.run).toContain('review-state.sh');
  // Shell arithmetic rejects a fractional limit such as 7.5, which `timeout` accepts.
  expect(run.run).not.toContain('TIME_LIMIT_MINUTES * 60');
  expect(run.run).toContain("m * 60");
  expect(run.env.HEAD_SHA).toBe('${{ github.event.pull_request.head.sha }}');
});

// Runs the verdict step with a stub `gh` that filters a reviews fixture and logs every dismissal.
const runVerdict = (reviews) => {
  const dir = mkdtempSync(join(tmpdir(), 'openhands-verdict-'));
  const log = join(dir, 'dismissed.log');
  writeFileSync(log, '');
  writeFileSync(join(dir, 'reviews.json'), JSON.stringify(reviews));
  writeFileSync(
    join(dir, 'gh'),
    `#!/usr/bin/env bash
for arg in "$@"; do case "$arg" in repos/*/dismissals) echo "$arg" >> "${log}"; exit 0 ;; esac; done
while [ $# -gt 0 ]; do [ "$1" = --jq ] && { filter=$2; break; }; shift; done
jq -r "$filter" "${join(dir, 'reviews.json')}"
`,
  );
  chmodSync(join(dir, 'gh'), 0o755);
  symlinkSync(process.cwd(), join(dir, '.ai-workflows'));
  const step = verdict.steps.find((s) => s.name === 'Read the OpenHands review on the head commit');
  const { exitCode } = Bun.spawnSync(['bash', '-c', step.run], {
    cwd: dir,
    env: {
      PATH: `${dir}:${process.env.PATH}`,
      GH_TOKEN: 'stub',
      REPOSITORY: 'owner/repo',
      PR_NUMBER: '1',
      HEAD_SHA: 'head',
      REVIEWER: 'bot',
      BLOCK: 'true',
    },
  });
  return { exitCode, dismissed: readFileSync(log, 'utf8').split('\n').filter(Boolean) };
};
const reviewOf = (id, login, commit, state) => ({ id, user: { login }, commit_id: commit, state });

test("a clean review of the head commit dismisses only the reviewer's own older change requests", () => {
  const result = runVerdict([
    reviewOf(1, 'bot', 'old', 'CHANGES_REQUESTED'),
    reviewOf(2, 'person', 'old', 'CHANGES_REQUESTED'),
    reviewOf(3, 'bot', 'old', 'COMMENTED'),
    reviewOf(4, 'bot', 'head', 'COMMENTED'),
  ]);
  expect(result).toEqual({ exitCode: 0, dismissed: ['repos/owner/repo/pulls/1/reviews/1/dismissals'] });
});

test('no change request is dismissed before the head commit has a clean review', () => {
  const older = reviewOf(1, 'bot', 'old', 'CHANGES_REQUESTED');
  expect(runVerdict([older])).toEqual({ exitCode: 1, dismissed: [] });
  expect(runVerdict([older, reviewOf(2, 'bot', 'head', 'CHANGES_REQUESTED')])).toEqual({ exitCode: 1, dismissed: [] });
});
