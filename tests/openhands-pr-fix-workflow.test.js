const { expect, test } = require('bun:test');
const { readFileSync } = require('node:fs');

const workflowPath = '.github/workflows/openhands-pr-fix.yml';
const workflowText = readFileSync(workflowPath, 'utf8');
const workflow = Bun.YAML.parse(workflowText);
const trigger = workflow.on ?? workflow[true];
const job = workflow.jobs['openhands-pr-fix'];
const steps = job.steps;

test('the workflow is reusable and accepts the selected PR-fix inputs', () => {
  expect(Object.keys(trigger)).toEqual(['workflow_call']);
  expect(Object.keys(trigger.workflow_call.inputs)).toEqual([
    'pr',
    'manual',
    'time_limit_minutes',
    'runner_label',
    'model',
  ]);
  expect(trigger.workflow_call.inputs.pr).toMatchObject({ type: 'number', required: true });
  expect(trigger.workflow_call.inputs.manual.default).toBe(false);
  expect(trigger.workflow_call.inputs.time_limit_minutes.default).toBe(0);
  expect(trigger.workflow_call.inputs.runner_label.default).toBe('review');
  expect(trigger.workflow_call.inputs.model.default).toBe('openhands-local-max');
  expect(job['timeout-minutes']).toBe("${{ github.event_name == 'pull_request' && 5 || ((inputs.manual || inputs.time_limit_minutes > 25) && 65 || 30) }}");
});

test('the same-repository precheck precedes credential minting and PR checkout', () => {
  const names = steps.map((step) => step.name);
  expect(names.indexOf('Precheck pull request')).toBeLessThan(names.indexOf('Mint repository installation token'));
  expect(names.indexOf('Mint repository installation token')).toBeLessThan(names.indexOf('Check out pull request head'));
  expect(steps.find((step) => step.name === 'Precheck pull request').run).toContain(
    'gh pr view "$PR_NUMBER" --json state,mergeable,mergeStateStatus,statusCheckRollup,labels,headRepository,headRepositoryOwner,headRefName,headRefOid,baseRefName,isCrossRepository,files,author',
  );
  expect(steps.find((step) => step.name === 'Precheck pull request').run).toContain(
    '.state == "OPEN" and .isCrossRepository == false and .headRepository.nameWithOwner == $repository',
  );
});

test('the installation token requests only the declared scopes and conditionally requests workflows', () => {
  const tokenStep = steps.find((step) => step.name === 'Mint repository installation token');
  expect(tokenStep.with).toMatchObject({
    'permission-contents': 'write',
    'permission-pull-requests': 'write',
    'permission-issues': 'write',
    'permission-actions': 'read',
    'permission-checks': 'read',
    'permission-statuses': 'read',
  });
  expect(tokenStep.with['permission-workflows']).toContain("steps.precheck.outputs.touches_workflows == 'true'");
  expect(tokenStep.with.repositories).toBe('${{ github.event.repository.name }}');
});

test('workflow and prompt checkouts stay outside the PR checkout directory', () => {
  const prCheckout = steps.find((step) => step.name === 'Check out pull request head');
  expect(prCheckout.with.path).toBe('pr-worktree');
  expect(prCheckout.with['fetch-depth']).toBe(0);
  expect(prCheckout.with['persist-credentials']).toBe(false);

  const workflowCheckout = steps.find((step) => step.name === 'Check out workflow files');
  expect(workflowCheckout.with.path).toBe('.ai-workflows');
  expect(workflowCheckout.with.ref).toBe("${{ fromJSON(toJSON(job))['workflow_sha'] }}");

  const promptCheckout = steps.find((step) => step.name === 'Check out prompt catalog');
  expect(promptCheckout.with.path).toBe('.ai-llm-prompts');
  expect(promptCheckout.with['sparse-checkout']).toBe('automation/ai-workflows-pr-fix.md');
});

test('the pinned iterate skill precedes the rendered prompt and the shared OpenHands action gets its runtime inputs', () => {
  const skillDownload = steps.find((step) => step.name === 'Download pinned iterate skill');
  expect(skillDownload.env.ITERATE_SKILL_URL).toContain('76c7aa6fdc45bbc6e8e4f93a38370886f44d690b');
  expect(workflowText).toContain(`${skillDownload.env.ITERATE_SKILL_URL} # pinned third-party ref`);
  expect(steps.find((step) => step.name === 'Put skill ahead of rendered prompt').run).toContain(
    'cat "$RUNNER_TEMP/openhands-iterate-skill.md"',
  );

  const agentStep = steps.find((step) => step.name === 'Run OpenHands agent');
  expect(agentStep.with).toMatchObject({
    agent: 'openhands',
    openhands_model: '${{ inputs.model }}',
    openhands_time_limit_minutes: '${{ steps.precheck.outputs.effective_time_limit }}',
    openhands_github_token: '${{ steps.app-token.outputs.token }}',
    openhands_head_branch: '${{ steps.precheck.outputs.head_ref_name }}',
  });
  expect(agentStep.with.working_directory).toBe('${{ github.workspace }}/pr-worktree');
});

test('shell steps receive untrusted values through environment variables', () => {
  for (const step of steps) {
    if (step.run) expect(step.run).not.toContain('${{');
  }
});

test('the final report labels the PR, checks run comments, and fails only for a blocked outcome', () => {
  expect(workflowText).toContain('openhands:mergeable');
  expect(workflowText).toContain('openhands:blocked');
  expect(workflowText).toContain('needs-lead');
  expect(workflowText).toContain('<!-- openhands-pr-fix -->');
  expect(workflowText).toContain('gh api --paginate');
  expect(workflowText).toContain('gh pr comment "$PR_NUMBER" --body-file');
  expect(workflowText).toContain('if: ${{ always() && steps.precheck.outputs.proceed == \'true\' }}');
});

test('the shared actions pass the selected token, branch and time limit to OpenHands', () => {
  const wrapper = readFileSync('.github/actions/run-ai-agent/action.yml', 'utf8');
  const openhands = readFileSync('.github/actions/run-ai-agent/openhands/action.yml', 'utf8');
  expect(wrapper).toContain('openhands_github_token:');
  expect(wrapper).toContain('openhands_head_branch:');
  expect(wrapper).toContain('openhands_time_limit_minutes:');
  expect(openhands).toContain('GH_TOKEN: ${{ inputs.github_token || github.token }}');
  expect(openhands).toContain('HEAD_BRANCH: ${{ inputs.head_branch }}');
});
