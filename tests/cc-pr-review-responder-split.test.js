const { expect, test } = require('bun:test');
const { readFileSync } = require('node:fs');

const file = '.github/workflows/cc-pr-review-responder.yml';
const workflow = Bun.YAML.parse(readFileSync(file, 'utf8'));
const call = (workflow.on ?? workflow[true]).workflow_call;
const job = workflow.jobs.respond;

test('the compatibility entry forwards the PR to OpenHands', () => {
  expect(Object.keys(workflow.jobs)).toEqual(['respond']);
  expect(job.uses).toBe('./.github/workflows/openhands-pr-fix.yml');
  expect(job.with).toEqual({
    pr: '${{ github.event.pull_request.number || fromJSON(inputs.pr_number || \'0\') }}',
    manual: false,
    runner_label: '${{ inputs.runner_label }}',
    model: "${{ inputs.local_model || 'review-local' }}",
  });
  expect(job.permissions).toEqual({ contents: 'read', 'id-token': 'write' });
  expect(job.steps).toBeUndefined();
});

test('the compatibility entry retains the same-repository and dry-run guards', () => {
  expect(job.if).toContain('!inputs.dry_run');
  expect(job.if).toContain("(github.event.pull_request.number || inputs.pr_number) != ''");
  expect(job.if).toContain('github.event.pull_request.head.repo.full_name == github.repository');
  expect(job.if).toContain("github.event.sender.login != 'claude[bot]'");
  expect(job.if).toContain("github.event.sender.login != 'github-actions[bot]'");
});

test('the compatibility entry declares and forwards the credentials needed by OpenHands', () => {
  expect(Object.keys(call.secrets).sort()).toEqual([
    'GH_APP_CLAUDE_BOT_PRIVATE_KEY',
    'LLM_ROUTER_API_KEY',
    'LLM_ROUTER_BASE_URL',
    'OPENBAO_ADDR',
  ]);
  expect(job.secrets).toEqual({
    LLM_ROUTER_BASE_URL: '${{ secrets.LLM_ROUTER_BASE_URL }}',
    LLM_ROUTER_API_KEY: '${{ secrets.LLM_ROUTER_API_KEY }}',
    OPENBAO_ADDR: '${{ secrets.OPENBAO_ADDR }}',
    GH_APP_CLAUDE_BOT_PRIVATE_KEY: '${{ secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY }}',
  });
  expect(workflow.permissions).toEqual({});
});
