const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');
const { join } = require('path');

// The review job handles untrusted pull request text and the router key. The gate job
// validates the artifact and holds the App key used to publish the verdict.
const loadWorkflow = () => Bun.YAML.parse(readFileSync(join('.github', 'workflows', 'policy-gate.yml'), 'utf8'));
const loadAction = (name) => Bun.YAML.parse(readFileSync(join('.github', 'actions', name, 'action.yml'), 'utf8'));
const workflow = loadWorkflow();
const reviewAction = loadAction('policy-gate-review');
const publishAction = loadAction('policy-gate-publish');
const APP_REFS = ['GH_APP_CLAUDE_BOT_PRIVATE_KEY', 'GH_APP_CLAUDE_BOT_ID'];
const ROUTER_REFS = ['LLM_ROUTER_API_KEY', 'actions/ai-inference'];
const serialized = (node) => JSON.stringify(node);

const mentions = (node, refs) => {
  const text = serialized(node);
  return refs.some((ref) => text.includes(ref));
};

const holdersOf = (refs) =>
  Object.entries(workflow.jobs)
    .filter(([, job]) => mentions(job, refs))
    .map(([name]) => name)
    .sort();

const actionStep = (action, name) => action.runs.steps.find((candidate) => candidate.name === name);

test('the review job holds neither the App key nor the App id', () => {
  expect(mentions(workflow.jobs.review, APP_REFS)).toBe(false);
});

test('only the gate job references the App key or the App id', () => {
  expect(holdersOf(APP_REFS)).toEqual(['gate']);
});

test('only the review job calls the router', () => {
  expect(holdersOf(ROUTER_REFS)).toEqual(['review']);
});

test('the gate job keeps its name and runs after the review job', () => {
  expect(workflow.jobs.gate.name).toBe('Policy gate');
  expect(workflow.jobs.gate.needs).toEqual(['review']);
});

test('the review job hands its result to the gate job through an artifact', () => {
  const uploads = workflow.jobs.review.steps.filter((step) => step.uses?.startsWith('actions/upload-artifact@'));
  const downloads = workflow.jobs.gate.steps.filter((step) => step.uses?.startsWith('actions/download-artifact@'));
  expect(uploads).toHaveLength(1);
  expect(downloads).toHaveLength(1);
  expect(downloads[0].with.name).toBe(uploads[0].with.name);
});

test('composite action inputs preserve the job credential boundary', () => {
  const reviewInputs = Object.keys(reviewAction.inputs);
  expect(reviewInputs).toContain('llm-router-base-url');
  expect(reviewInputs).toContain('llm-router-api-key');
  const allowedReviewCredentials = ['llm-router-api-key', 'max-tokens'];
  expect(reviewInputs.filter((name) => /app|alert|ntfy|token|key|credential/i.test(name) && !allowedReviewCredentials.includes(name))).toEqual([]);

  const publishInputs = Object.keys(publishAction.inputs);
  expect(publishInputs).toContain('gh-app-claude-bot-private-key');
  expect(publishInputs).toContain('gh-app-claude-bot-id');
  expect(publishInputs).toContain('ntfy-base-url');
  expect(publishInputs.filter((name) => /router|llm/i.test(name))).toEqual([]);

  const reviewCall = workflow.jobs.review.steps.find((step) => step.id === 'policy-gate-review');
  expect(reviewCall.with['llm-router-base-url']).toBe('${{ secrets.LLM_ROUTER_BASE_URL }}');
  expect(reviewCall.with['llm-router-api-key']).toBe('${{ secrets.LLM_ROUTER_API_KEY }}');
  const publishCall = workflow.jobs.gate.steps.find((step) => step.uses?.endsWith('/policy-gate-publish'));
  expect(publishCall.with['gh-app-claude-bot-private-key']).toBe('${{ secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY }}');
  expect(publishCall.with['gh-app-claude-bot-id']).toBe('${{ vars.GH_APP_CLAUDE_BOT_ID }}');
  expect(publishCall.with['ntfy-base-url']).toBe('${{ secrets.NTFY_BASE_URL }}');
});

test('only the review job checks out the pull request head', () => {
  const checkoutJobs = Object.entries(workflow.jobs)
    .filter(([, job]) => job.steps.some((step) =>
      step.uses?.startsWith('actions/checkout@') && step.with?.ref === '${{ github.event.pull_request.head.sha }}'))
    .map(([name]) => name);
  expect(checkoutJobs).toEqual(['review']);
  expect(workflow.jobs.gate.steps.some((step) => step.uses?.startsWith('actions/checkout@') &&
    step.with?.ref === '${{ github.event.pull_request.head.sha }}')).toBe(false);
});

test('publish action retains the original gate conditions after the input substitution', () => {
  const conditions = [
    ['Validate the verdict', "inputs.verdict-status == 'ok'"],
    ['Settle the verdict state', undefined],
    ['Set verdict enforcement mode', "steps.state.outputs.state == 'ok'"],
    ['Find the OpenBao check-token role', "steps.state.outputs.state != 'override'"],
    ['Read the check-run token from OpenBao', "steps.check-role.outputs.addr != ''"],
    ['Mint the check-run token', "steps.state.outputs.state != 'override' && steps.check-token-oidc.outputs.CHECK_TOKEN == ''"],
    ['Record which path minted the check-run token', "steps.state.outputs.state != 'override'"],
    ['Report gateway unavailability', "steps.state.outputs.state == 'router-request-failed' || steps.state.outputs.state == 'invalid-response' || steps.state.outputs.state == 'truncated-response'"],
    ['Render the verdict', "steps.state.outputs.state == 'ok' || steps.state.outputs.state == 'override'"],
    ['Post sticky comment', '${{ !cancelled() && (success() || steps.gateway.outcome == \'failure\') }}'],
    ['Publish the override audit line', "steps.state.outputs.state == 'override'"],
    ['Post the verdict check run', "steps.state.outputs.state == 'ok'"],
    ['Enforce the verdict', "steps.enforcement.outputs.blocking == 'true' && steps.state.outputs.state == 'ok'"],
  ];

  const start = publishAction.runs.steps.findIndex((step) => step.name === 'Validate the verdict');
  const end = publishAction.runs.steps.findIndex((step) => step.name === 'Enforce the verdict');
  expect(publishAction.runs.steps.slice(start, end + 1).map(({ name }) => name)).toEqual(conditions.map(([name]) => name));
  for (const [name, expectedIf] of conditions) {
    expect(actionStep(publishAction, name).if).toBe(expectedIf);
  }
});

test('every bash step in the split actions parses', () => {
  const { spawnSync } = require('child_process');
  for (const action of [reviewAction, publishAction]) {
    for (const step of action.runs.steps.filter((candidate) => candidate.run && candidate.shell === 'bash')) {
      const parsed = spawnSync('bash', ['-n'], { input: step.run, encoding: 'utf8' });
      expect({ step: step.name, stderr: parsed.stderr }).toEqual({ step: step.name, stderr: '' });
    }
  }
});
