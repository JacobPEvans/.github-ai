const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');
const { join } = require('path');

const workflow = Bun.YAML.parse(readFileSync(join('.github', 'workflows', 'policy-gate.yml'), 'utf8'));
const action = Bun.YAML.parse(readFileSync(join('.github', 'actions', 'policy-gate', 'action.yml'), 'utf8'));
const job = workflow.jobs.gate;
const workflowSteps = job.steps;
const actionSteps = action.runs.steps;
const step = (steps, name) => steps.find((candidate) => candidate.name === name);
const serialized = (value) => JSON.stringify(value);

test('policy-gate keeps one gate job with its existing runner contract', () => {
  expect(workflow.name).toBe('Policy Gate');
  expect(Object.keys(workflow.jobs)).toEqual(['gate']);
  expect(job.name).toBe('Policy gate');
  expect(job['runs-on']).toBe("${{ inputs.runner_label || 'self-hosted' }}");
  expect(job['timeout-minutes']).toBe("${{ github.event_name == 'pull_request' && 5 || 30 }}");
  expect(job.permissions).toBeUndefined();
  expect(job.outputs).toBeUndefined();
  expect(workflow.permissions).toBeUndefined();
  expect(workflow.on.workflow_call.outputs).toBeUndefined();
  expect(workflow.on.workflow_call.inputs).toMatchObject({
    rubric: { type: 'string', default: 'policy' },
    runner_label: { type: 'string', default: 'self-hosted' },
    model: { type: 'string', default: 'medium' },
    max_diff_kb: { type: 'number', default: 150 },
    max_tokens: { type: 'number', default: 1500 },
    blocking: { type: 'boolean', default: false },
  });
  expect(Object.keys(workflow.on.workflow_call.secrets)).toEqual([
    'LLM_ROUTER_BASE_URL',
    'LLM_ROUTER_API_KEY',
    'NTFY_BASE_URL',
    'GH_APP_CLAUDE_BOT_PRIVATE_KEY',
  ]);
  for (const secret of Object.values(workflow.on.workflow_call.secrets)) {
    expect(secret.required).toBe(false);
  }
  expect(workflow.env.LEAK_ADVISORY_END_DATE).toBe('2026-11-23');
  expect(workflow.concurrency.group).toBe("${{ inputs.rubric == 'policy' && 'policy-gate' || format('{0}-review', inputs.rubric) }}-${{ github.repository }}-${{ github.event.pull_request.number || github.run_id }}");
  expect(workflow.concurrency['cancel-in-progress']).toBe(false);
});

test('policy-gate checks inputs and checks out both repositories before calling the action', () => {
  expect(workflowSteps.map(({ name }) => name)).toEqual([
    'Check the rubric name',
    'Require the router secrets',
    'Checkout pull request head',
    'Checkout ai-workflows scripts',
    'Run policy gate action',
  ]);

  const rubric = workflowSteps[0];
  expect(rubric.env.RUBRIC).toBe('${{ inputs.rubric }}');
  expect(rubric.run).toContain('policy security leak semantic code');
  const router = workflowSteps[1];
  expect(router.env.LLM_ROUTER_BASE_URL).toBe('${{ secrets.LLM_ROUTER_BASE_URL }}');
  expect(router.env.LLM_ROUTER_API_KEY).toBe('${{ secrets.LLM_ROUTER_API_KEY }}');

  const prCheckout = workflowSteps[2];
  expect(prCheckout.uses).toBe('actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1');
  expect(prCheckout.with.ref).toBe('${{ github.event.pull_request.head.sha }}');
  expect(prCheckout.with['fetch-depth']).toBe(0);
  expect(prCheckout.with['persist-credentials']).toBe(false);

  const trustedCheckout = workflowSteps[3];
  expect(trustedCheckout.uses).toBe(prCheckout.uses);
  expect(trustedCheckout.with.repository).toBe('JacobPEvans/.github-ai');
  expect(trustedCheckout.with.ref).toBe('${{ job.workflow_sha }}');
  expect(trustedCheckout.with.path).toBe('.ai-workflows');
  expect(trustedCheckout.with['persist-credentials']).toBe(false);
  expect(trustedCheckout.with['sparse-checkout']).toContain('.github/actions/policy-gate');

  const call = workflowSteps[4];
  expect(call.uses).toBe('./.ai-workflows/.github/actions/policy-gate');
  expect(call.with.rubric).toBe('${{ inputs.rubric }}');
  expect(call.with['llm-router-base-url']).toBe('${{ secrets.LLM_ROUTER_BASE_URL }}');
  expect(call.with['llm-router-api-key']).toBe('${{ secrets.LLM_ROUTER_API_KEY }}');
  expect(call.with['ntfy-base-url']).toBe('${{ secrets.NTFY_BASE_URL }}');
  expect(call.with['gh-app-claude-bot-private-key']).toBe('${{ secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY }}');
  expect(call.with['leak-advisory-end-date']).toBe('${{ env.LEAK_ADVISORY_END_DATE }}');
});

test('the composite action receives secrets as inputs and exposes each only to its using steps', () => {
  expect(action.inputs['llm-router-base-url']).toBeDefined();
  expect(action.inputs['llm-router-api-key']).toBeDefined();
  expect(action.inputs['ntfy-base-url']).toBeDefined();
  expect(action.inputs['gh-app-claude-bot-private-key']).toBeDefined();
  expect(action.env).toBeUndefined();
  expect(serialized(action)).not.toContain('secrets.');

  const secretConsumers = [
    ['inputs.llm-router-base-url', ['Request the rubric verdict']],
    ['inputs.llm-router-api-key', ['Request the rubric verdict']],
    ['inputs.ntfy-base-url', ['Report gateway unavailability', 'Publish the override audit line']],
    ['inputs.gh-app-claude-bot-private-key', ['Mint the check-run token']],
    ['inputs.app-key-configured', ['Report gateway unavailability']],
  ];
  for (const [reference, expectedNames] of secretConsumers) {
    const consumers = actionSteps.filter((candidate) => serialized(candidate).includes(reference));
    expect(consumers.map(({ name }) => name).sort()).toEqual(expectedNames.sort());
    for (const candidate of consumers) {
      const { env, with: stepWith, ...rest } = candidate;
      expect(serialized({ env, with: stepWith })).toContain(reference);
      expect(serialized(rest)).not.toContain(reference);
    }
  }

  const request = step(actionSteps, 'Request the rubric verdict');
  expect(request.with.endpoint).toBe('${{ inputs.llm-router-base-url }}');
  expect(request.with.token).toBe('${{ inputs.llm-router-api-key }}');

  const mint = step(actionSteps, 'Mint the check-run token');
  expect(mint.with['private-key']).toBe('${{ inputs.gh-app-claude-bot-private-key }}');
  expect(mint.with['permission-checks']).toBe('write');

  const routerRefs = ['inputs.llm-router-base-url', 'inputs.llm-router-api-key'];
  const tokenRefs = ['steps.check-token-oidc.outputs.CHECK_TOKEN', 'steps.check-token.outputs.token'];
  for (const candidate of actionSteps) {
    const text = serialized(candidate);
    if (routerRefs.some((ref) => text.includes(ref))) {
      expect(text).not.toContain('inputs.gh-app-claude-bot-private-key');
      expect(tokenRefs.some((ref) => text.includes(ref))).toBe(false);
    }
    if (text.includes('inputs.gh-app-claude-bot-private-key') || tokenRefs.some((ref) => text.includes(ref))) {
      expect(routerRefs.some((ref) => text.includes(ref))).toBe(false);
    }
  }

  const report = step(actionSteps, 'Report gateway unavailability');
  expect(report.env.NTFY_BASE_URL).toBe('${{ inputs.ntfy-base-url }}');
  expect(report.env.GITHUB_TOKEN).toBe('${{ steps.check-token-oidc.outputs.CHECK_TOKEN || steps.check-token.outputs.token }}');
  expect(report.env.CHECK_TOKEN_CAUSE).not.toContain('inputs.gh-app-claude-bot-private-key');
  const audit = step(actionSteps, 'Publish the override audit line');
  expect(audit.env.BASE_URL).toBe('${{ inputs.ntfy-base-url }}');
});

test('the verdict token is minted after validation and action outputs retain the job outputs', () => {
  const names = actionSteps.map(({ name }) => name);
  expect(names).toEqual([
    'Create the per-rubric workspace',
    'Checkout prompt catalog',
    'Check for the override label',
    'Request the rubric verdict',
    'Stage the verdict for the gate job',
    'Require the review job to succeed',
    'Validate the verdict',
    'Settle the verdict state',
    'Set verdict enforcement mode',
    'Find the OpenBao check-token role',
    'Read the check-run token from OpenBao',
    'Mint the check-run token',
    'Record which path minted the check-run token',
    'Report gateway unavailability',
    'Render the verdict',
    'Post sticky comment',
    'Publish the override audit line',
    'Post the verdict check run',
    'Enforce the verdict',
  ]);
  expect(names.indexOf('Validate the verdict')).toBeGreaterThanOrEqual(0);
  expect(names.indexOf('Mint the check-run token')).toBeGreaterThan(names.indexOf('Validate the verdict'));
  expect(names.at(-1)).toBe('Enforce the verdict');
  const requestFailure = step(actionSteps, 'Require the review job to succeed');
  expect(requestFailure.if).toBe('${{ failure() }}');
  expect(requestFailure.if).not.toContain('steps.verdict.outputs.outcome');
  expect(action.outputs.has_override.value).toBe('${{ steps.override.outputs.has_override }}');
  expect(action.outputs.verdict_status.value).toBe('${{ steps.handoff.outputs.status }}');

  const validate = step(actionSteps, 'Validate the verdict');
  expect(validate['continue-on-error']).toBe(true);
  expect(validate.if).toBe("${{ steps.handoff.outputs.status == 'ok' }}");
  for (const name of ['Read the check-run token from OpenBao', 'Mint the check-run token']) {
    expect(step(actionSteps, name)['continue-on-error']).toBe(true);
  }
  expect(step(actionSteps, 'Post the verdict check run')['continue-on-error']).toBe(
    "${{ steps.enforcement.outputs.blocking != 'true' }}",
  );
  expect(step(actionSteps, 'Post sticky comment').if).toContain("steps.gateway.outcome == 'failure'");
  expect(action.inputs['leak-advisory-end-date'].default).toBe(workflow.env.LEAK_ADVISORY_END_DATE);
});

test('policy-gate composite steps keep the original gate conditions', () => {
  const originalConditions = [
    ['Stage the verdict for the gate job', undefined],
    ['Require the review job to succeed', '${{ failure() }}'],
    ['Validate the verdict', "${{ steps.handoff.outputs.status == 'ok' }}"],
    ['Settle the verdict state', undefined],
    ['Set verdict enforcement mode', "${{ steps.state.outputs.state == 'ok' }}"],
    ['Find the OpenBao check-token role', "${{ steps.state.outputs.state != 'override' }}"],
    ['Read the check-run token from OpenBao', "${{ steps.check-role.outputs.addr != '' }}"],
    [
      'Mint the check-run token',
      "${{ steps.state.outputs.state != 'override' && steps.check-token-oidc.outputs.CHECK_TOKEN == '' }}",
    ],
    ['Record which path minted the check-run token', "${{ steps.state.outputs.state != 'override' }}"],
    [
      'Report gateway unavailability',
      "${{ steps.state.outputs.state == 'router-request-failed' || steps.state.outputs.state == 'invalid-response' || steps.state.outputs.state == 'truncated-response' }}",
    ],
    [
      'Render the verdict',
      "${{ steps.state.outputs.state == 'ok' || steps.state.outputs.state == 'override' }}",
    ],
    ['Post sticky comment', "${{ !cancelled() && (success() || steps.gateway.outcome == 'failure') }}"],
    ['Publish the override audit line', "${{ steps.state.outputs.state == 'override' }}"],
    ['Post the verdict check run', "${{ steps.state.outputs.state == 'ok' }}"],
    [
      'Enforce the verdict',
      "${{ steps.enforcement.outputs.blocking == 'true' && steps.state.outputs.state == 'ok' }}",
    ],
  ];

  for (const [name, expectedIf] of originalConditions) {
    expect(step(actionSteps, name).if).toBe(expectedIf);
  }
});

test('per-rubric state uses unique runner-temp files and only trusted scripts execute', () => {
  const workspace = step(actionSteps, 'Create the per-rubric workspace');
  expect(workspace.run).toContain('RUNNER_TEMP/policy-gate-');
  expect(workspace.run).toContain('RUBRIC');
  expect(workspace.run).toContain('GITHUB_RUN_ID');
  expect(workspace.run).toContain('GITHUB_RUN_ATTEMPT');
  expect(workspace.run).toContain('mktemp -d');

  const handoff = step(actionSteps, 'Stage the verdict for the gate job');
  expect(handoff.run).toContain('"$POLICY_GATE_DIR/verdict.json"');
  expect(serialized(actionSteps)).not.toContain('upload-artifact');
  expect(serialized(actionSteps)).not.toContain('download-artifact');

  const scriptPaths = actionSteps.flatMap((candidate) => {
    const run = candidate.run ?? '';
    return [...run.matchAll(/\bbash\s+["']?([^"'\s]+\.sh)/g)].map((match) => match[1]);
  });
  expect(scriptPaths.length).toBeGreaterThan(0);
  for (const path of scriptPaths) {
    expect(path).toContain('.ai-workflows/.github/scripts/');
  }

  const actionUses = actionSteps.map(({ uses }) => uses).filter(Boolean);
  expect(actionUses).toContain('./.ai-workflows/.github/actions/checkout-prompts');
  expect(actionUses).toContain('./.ai-workflows/.github/actions/rubric-verdict');
  expect(actionUses.filter((uses) => uses.startsWith('./.ai-workflows/'))).toEqual([
    './.ai-workflows/.github/actions/checkout-prompts',
    './.ai-workflows/.github/actions/rubric-verdict',
  ]);
  expect(actionUses.some((uses) => uses.startsWith('actions/checkout@'))).toBe(false);
  expect(actionUses.some((uses) => uses.startsWith('actions/upload-artifact@'))).toBe(false);
  expect(actionUses.some((uses) => uses.startsWith('actions/download-artifact@'))).toBe(false);
  expect(actionUses.filter((uses) => !uses.startsWith('./.ai-workflows/'))).toEqual([
    'hashicorp/vault-action@892a26828f195e65540a40b4768ae4571f51ebfc',
    'actions/create-github-app-token@f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc',
    'actions/github-script@3a2844b7e9c422d3c10d287c895573f7108da1b3',
  ]);
  expect(step(actionSteps, 'Post sticky comment').with.script).toContain(
    "require('./.ai-workflows/.github/scripts/shared/sticky-comment.js')",
  );
  for (const candidate of actionSteps.filter(({ run }) => run !== undefined)) {
    expect(candidate.shell).toBe('bash');
  }
});
