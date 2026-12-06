const { expect, test } = require('bun:test');
const { readFileSync } = require('node:fs');

const workflow = Bun.YAML.parse(readFileSync('.github/workflows/openhands-pr-fix.yml', 'utf8'));
const trigger = workflow.on ?? workflow[true];
const job = workflow.jobs['openhands-pr-fix'];

test('reusable trigger and inputs are fixed', () => {
  expect(Object.keys(trigger)).toEqual(['workflow_call']);
  const inputs = trigger.workflow_call.inputs;
  expect(Object.keys(inputs)).toEqual(['pr', 'manual', 'time_limit_minutes', 'runner_label', 'model']);
  expect(inputs.pr).toMatchObject({ type: 'number', required: true });
  expect(inputs.manual).toMatchObject({ type: 'boolean', default: false });
  expect(inputs.time_limit_minutes).toMatchObject({ type: 'number', default: 0 });
  expect(inputs.runner_label).toMatchObject({ type: 'string', default: 'review' });
  expect(inputs.model).toMatchObject({ type: 'string', default: 'openhands-local-max' });
});

test('the organisation policy timeout expression is preserved', () => {
  expect(job['timeout-minutes']).toBe("${{ github.event_name == 'pull_request' && 5 || ((inputs.manual || inputs.time_limit_minutes > 25) && 65 || 30) }}");
});

test('the calling-repository token is scoped before any run step', () => {
  const token = job.steps[0];
  expect(token.uses).toBe('actions/create-github-app-token@f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc');
  expect(token.with.owner).toBe('${{ github.repository_owner }}');
  expect(token.with.repositories).toBe('${{ github.event.repository.name }}');
  expect(job.steps.findIndex((step) => step.run)).toBeGreaterThan(0);
});

test('the outcome step applies the two outcome labels', () => {
  const finalStep = job.steps.at(-1);
  expect(finalStep.run).toContain('--add-label openhands:mergeable');
  expect(finalStep.run).toContain('--add-label openhands:blocked,needs-lead');
});
