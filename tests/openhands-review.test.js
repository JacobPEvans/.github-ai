const { expect, test } = require('bun:test');
const { chmodSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } = require('fs');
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

test('the review starts again with a fresh context while an attempt posted nothing', () => {
  // Each attempt is [exit code of the agent, review state after it]; the limit is fractional on purpose.
  const attempt = (...attempts) => {
    const dir = mkdtempSync(join(tmpdir(), 'openhands-review-'));
    const scripts = join(dir, '.ai-workflows/.github/scripts/openhands');
    mkdirSync(scripts, { recursive: true });
    mkdirSync(join(dir, 'pr-repo'));
    writeFileSync(join(dir, 'limits'), '');
    writeFileSync(join(dir, 'timeout'), `#!/usr/bin/env bash
echo "$2" >> "${dir}/limits"
case "$(wc -l < "${dir}/limits" | tr -d ' ')" in ${attempts.map(([code], i) => `${i + 1}) exit ${code} ;;`).join(' ')} esac
`);
    chmodSync(join(dir, 'timeout'), 0o755);
    writeFileSync(join(scripts, 'review-state.sh'), `case "$(wc -l < "${dir}/limits" | tr -d ' ')" in ${attempts.map(([, state], i) => `${i + 1}) echo ${state} ;;`).join(' ')} esac
`);
    const { exitCode } = Bun.spawnSync(['bash', '-c', run.run], {
      cwd: join(dir, 'pr-repo'),
      env: { PATH: `${dir}:${process.env.PATH}`, TIME_LIMIT_MINUTES: '7.5', HEAD_SHA: 'head1' },
    });
    return { exitCode, limits: readFileSync(join(dir, 'limits'), 'utf8').trim().split('\n') };
  };
  const second = attempt([124, 'NONE'], [0, 'COMMENTED']);
  expect(second.exitCode).toBe(0);
  expect(second.limits[0]).toBe('281s');
  expect(second.limits).toHaveLength(2);
  expect(attempt([124, 'COMMENTED'])).toMatchObject({ exitCode: 0, limits: ['281s'] });
  expect(attempt([0, 'NONE'], [0, 'NONE'], [0, 'COMMENTED'])).toMatchObject({ exitCode: 0, limits: { length: 3 } });
  expect(attempt([0, 'NONE'], [0, 'NONE'], [0, 'NONE'], [0, 'NONE'])).toMatchObject({ exitCode: 1, limits: { length: 4 } });
  expect(attempt([2, 'NONE'])).toMatchObject({ exitCode: 2, limits: ['281s'] });
});

// Runs the verdict step with a stub `gh` that filters a reviews fixture, answers 0 line comments, and logs every dismissal.
const runVerdict = (reviews) => {
  const dir = mkdtempSync(join(tmpdir(), 'openhands-verdict-'));
  const log = join(dir, 'dismissed.log');
  writeFileSync(log, '');
  writeFileSync(join(dir, 'reviews.json'), JSON.stringify(reviews));
  writeFileSync(
    join(dir, 'gh'),
    `#!/usr/bin/env bash
address=$2
for arg in "$@"; do case "$arg" in repos/*/dismissals) echo "$arg" >> "${log}"; exit 0 ;; esac; done
while [ $# -gt 0 ]; do [ "$1" = --jq ] && { filter=$2; break; }; shift; done
case "$address" in *"/comments"*) jq -r "$filter" <<< '[]' ;; *) jq -r "$filter" "${join(dir, 'reviews.json')}" ;; esac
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
const reviewOf = (id, login, commit, state) => ({ id, user: { login }, commit_id: commit, state, body: 'No findings.' });

test("a clean review of the head commit dismisses only the reviewer's own earlier change requests", () => {
  const result = runVerdict([
    reviewOf(1, 'bot', 'old', 'CHANGES_REQUESTED'),
    reviewOf(2, 'person', 'old', 'CHANGES_REQUESTED'),
    reviewOf(3, 'bot', 'head', 'CHANGES_REQUESTED'),
    reviewOf(4, 'bot', 'head', 'COMMENTED'),
  ]);
  const dismissal = (id) => `repos/owner/repo/pulls/1/reviews/${id}/dismissals`;
  expect(result).toEqual({ exitCode: 0, dismissed: [dismissal(1), dismissal(3)] });
});

test('no change request is dismissed before the head commit has a clean review', () => {
  const older = reviewOf(1, 'bot', 'old', 'CHANGES_REQUESTED');
  expect(runVerdict([older])).toEqual({ exitCode: 1, dismissed: [] });
  expect(runVerdict([older, reviewOf(2, 'bot', 'head', 'CHANGES_REQUESTED')])).toEqual({ exitCode: 1, dismissed: [] });
});
