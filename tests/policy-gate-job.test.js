const { expect, test } = require('bun:test');
const { existsSync, lstatSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

// One job reviews untrusted pull request text and publishes the verdict, so a review waits for a runner once.
const workflow = Bun.YAML.parse(readFileSync(join('.github', 'workflows', 'policy-gate.yml'), 'utf8'));
const loadAction = (name) => Bun.YAML.parse(readFileSync(join('.github', 'actions', name, 'action.yml'), 'utf8'));
const reviewAction = loadAction('policy-gate-review');
const publishAction = loadAction('policy-gate-publish');
const { steps } = workflow.jobs.gate;
const stepNamed = (name) => steps.find((step) => step.name === name);

test('one job, and only its last step fails on a finding', () => {
  expect(Object.keys(workflow.jobs)).toEqual(['gate']);
  expect(workflow.jobs.gate.name).toBe('Policy gate');
  expect(steps.at(-1).name).toBe('Enforce the verdict');
  expect(steps.at(-1).if).toBe("inputs.blocking && steps.publish.outputs.failed == 'true'");
  expect(publishAction.outputs.failed.value).toBe('${{ steps.render.outputs.failed }}');
});

test('the router key reaches the review step only, and no App key or OpenBao token is used', () => {
  const holders = steps.filter((step) => JSON.stringify(step).includes('LLM_ROUTER_API_KEY')).map((step) => step.name);
  expect(holders).toEqual(['Require the router secrets', 'Run the policy gate review action']);
  expect(Object.keys(publishAction.inputs).filter((name) => /router|llm|key|token/i.test(name))).toEqual([]);
  expect(JSON.stringify([steps, publishAction])).not.toMatch(/GH_APP_|vault-action|create-github-app-token/);
});

test('a symbolic link in the pull request is checked out as a plain file', () => {
  const checkout = stepNamed('Checkout pull request head');
  expect(checkout.with.ref).toBe('${{ github.event.pull_request.head.sha }}');
  const dir = mkdtempSync(join(tmpdir(), 'policy-gate-symlink-'));
  try {
    const git = (args, extra = {}) => {
      const result = Bun.spawnSync(['git', '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
        cwd: dir,
        env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', ...extra },
      });
      expect(result.exitCode, result.stderr.toString()).toBe(0);
    };
    git(['init', '-q']);
    symlinkSync('trusted.sh', join(dir, 'diff.txt'));
    git(['add', 'diff.txt']);
    git(['commit', '-q', '-m', 'test: add a link']);
    rmSync(join(dir, 'diff.txt'));
    git(['checkout', '-q', '--', 'diff.txt'], Object.fromEntries(Object.entries(checkout.env).map(([key, value]) => [key, String(value)])));
    expect(lstatSync(join(dir, 'diff.txt')).isSymbolicLink()).toBe(false);
    writeFileSync(join(dir, 'diff.txt'), 'text of the pull request');
    expect(existsSync(join(dir, 'trusted.sh'))).toBe(false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the verdict is handed over outside the pull request checkout', () => {
  for (const name of ['Run the policy gate review action', 'Publish the verdict']) {
    expect(stepNamed(name).with['handoff-dir']).toBe('${{ runner.temp }}/handoff');
  }
});

test('the publish action runs its steps in order under these conditions', () => {
  expect(publishAction.runs.steps.map((step) => [step.name, step.if])).toEqual([
    ['Create the per-rubric workspace', undefined],
    ['Validate the verdict', "inputs.verdict-status == 'ok'"],
    ['Settle the verdict state', undefined],
    ['Complete the description', "inputs.rubric == 'semantic' && steps.state.outputs.state == 'ok'"],
    ['Report gateway unavailability', "steps.state.outputs.state == 'router-request-failed' || steps.state.outputs.state == 'invalid-response' || steps.state.outputs.state == 'truncated-response'"],
    ['Render the verdict', "steps.state.outputs.state == 'ok' || steps.state.outputs.state == 'override'"],
    ['Post sticky comment', "${{ !cancelled() && (success() || steps.gateway.outcome == 'failure') }}"],
    ['Publish the override audit line', "steps.state.outputs.state == 'override'"],
  ]);
});

test('every bash step in the actions parses', () => {
  for (const action of [reviewAction, publishAction]) {
    for (const step of action.runs.steps.filter((candidate) => candidate.run && candidate.shell === 'bash')) {
      const parsed = Bun.spawnSync(['bash', '-n'], { stdin: Buffer.from(step.run) });
      expect({ step: step.name, stderr: parsed.stderr.toString() }).toEqual({ step: step.name, stderr: '' });
    }
  }
});
