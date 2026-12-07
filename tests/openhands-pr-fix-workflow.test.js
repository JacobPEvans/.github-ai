const { expect, test } = require('bun:test');
const { readFileSync } = require('node:fs');

const workflow = Bun.YAML.parse(readFileSync('.github/workflows/openhands-pr-fix.yml', 'utf8'));
const trigger = workflow.on ?? workflow[true];
const job = workflow.jobs['openhands-pr-fix'];
const dispatchWorkflow = Bun.YAML.parse(readFileSync('.github/workflows/openhands-pr-fix-dispatch.yml', 'utf8'));

test('reusable trigger and inputs are fixed', () => {
  expect(Object.keys(trigger)).toEqual(['workflow_call']);
  const inputs = trigger.workflow_call.inputs;
  expect(Object.keys(inputs)).toEqual(['repository', 'pr', 'head_branch', 'manual', 'time_limit_minutes', 'runner_label', 'model']);
  expect(inputs.repository).toMatchObject({ type: 'string', required: false, default: '' });
  expect(inputs.pr).toMatchObject({ type: 'number', required: false, default: 0 });
  expect(inputs.head_branch).toMatchObject({ type: 'string', required: false, default: '' });
  expect(inputs.manual).toMatchObject({ type: 'boolean', default: false });
  expect(inputs.time_limit_minutes).toMatchObject({ type: 'number', default: 0 });
  expect(inputs.runner_label).toMatchObject({ type: 'string', default: 'review' });
  expect(inputs.model).toMatchObject({ type: 'string', default: 'review-local' });
});

test('the target repository is resolved and validated before credentials', () => {
  const target = job.steps[0];
  expect(target.id).toBe('target');
  expect(target.env).toEqual({ TARGET: '${{ inputs.repository || github.repository }}' });
  expect(target.run).toContain('if [[ ! "$TARGET" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then');
  expect(target.run).toContain('echo "::error::Invalid repository target; expected owner/name" >&2');
  expect(target.run).toContain('owner="${TARGET%%/*}"');
  expect(target.run).toContain('name="${TARGET#*/}"');
  expect(target.run).toContain("printf 'repository=%s\\n' \"$TARGET\"");
  expect(target.run).toContain("printf 'owner=%s\\n' \"$owner\"");
  expect(target.run).toContain("printf 'name=%s\\n' \"$name\"");
  expect(target.run).not.toContain('${{');
});

test('the central dispatch workflow forwards one target to the reusable fixer', () => {
  const trigger = dispatchWorkflow.on ?? dispatchWorkflow[true];
  const job = dispatchWorkflow.jobs.fix;

  expect(Object.keys(dispatchWorkflow.jobs)).toEqual(['fix']);
  expect(trigger.workflow_dispatch.inputs.repository).toMatchObject({ type: 'string', required: true });
  expect(job.uses).toBe('./.github/workflows/openhands-pr-fix.yml');
  expect(job.with).toMatchObject({
    repository: '${{ inputs.repository }}',
    pr: '${{ fromJSON(inputs.pr) }}',
    manual: true,
  });
  expect(Object.keys(job.secrets)).toEqual(['LLM_ROUTER_BASE_URL', 'LLM_ROUTER_API_KEY', 'OPENBAO_ADDR']);
  expect(Object.keys(job.secrets).some((name) => name.startsWith('GH_APP_'))).toBe(false);
});

test('the pull request number is resolved once before checkout and reused by later steps', () => {
  const precheck = job.steps.find((step) => step.id === 'precheck');
  expect(workflow.concurrency.group).toBe('openhands-pr-fix-${{ inputs.repository || github.repository }}-${{ inputs.pr || inputs.head_branch }}');
  expect(precheck.env.PR_NUMBER).toBe('${{ inputs.pr }}');
  expect(precheck.env.HEAD_BRANCH).toBe('${{ inputs.head_branch }}');
  expect(precheck.run.split('\n').slice(0, 2)).toEqual([
    'set -euo pipefail',
    'if [[ "$PR_NUMBER" == "0" || -z "$PR_NUMBER" ]]; then',
  ]);
  expect(precheck.run).toContain('PR_NUMBER="$(gh pr view "$HEAD_BRANCH" --json number --jq .number)"');
  expect(precheck.run).toContain('printf \'pr_number=%s\\n\' "$PR_NUMBER" >> "$GITHUB_OUTPUT"');
  expect(precheck.run).toContain('::error::Provide either pr or head_branch');
  expect(job.steps.filter((step) => step.env?.PR_NUMBER).map((step) => step.env.PR_NUMBER)).toEqual([
    '${{ inputs.pr }}',
    '${{ steps.precheck.outputs.pr_number }}',
    '${{ steps.precheck.outputs.pr_number }}',
    '${{ steps.precheck.outputs.pr_number }}',
  ]);
});

test('the organisation policy timeout expression is preserved', () => {
  expect(job['timeout-minutes']).toBe("${{ github.event_name == 'pull_request' && 5 || ((inputs.manual || inputs.time_limit_minutes > 25) && 65 || 30) }}");
});

test('the calling-repository token is scoped before credential-dependent run steps', () => {
  const token = job.steps.find((step) => step.id === 'app-token');
  const finalToken = job.steps.find((step) => step.id === 'app-token-final');
  expect(token.uses).toBe('actions/create-github-app-token@f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc');
  for (const appToken of [token, finalToken]) {
    expect(appToken.with.owner).toBe('${{ steps.target.outputs.owner }}');
    expect(appToken.with.repositories).toBe('${{ steps.target.outputs.name }}');
  }
  expect(job.steps.findIndex((step) => step.run && step.id !== 'target')).toBeGreaterThan(job.steps.indexOf(token));
});

test('uses the App token or the OpenBao OIDC token for the PR fixer', () => {
  expect(trigger.workflow_call.secrets.OPENBAO_ADDR).toEqual({ required: false });
  expect(job.permissions).toEqual({ contents: 'read', 'id-token': 'write' });
  expect(job.env).toEqual({ APP_KEY_CONFIGURED: "${{ secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY != '' }}" });

  const appToken = job.steps.find((step) => step.id === 'app-token');
  const oidcRole = job.steps.find((step) => step.id === 'oidc-role');
  const oidcToken = job.steps.find((step) => step.id === 'oidc-token');
  expect([appToken.id, oidcRole.id, oidcToken.id]).toEqual(['app-token', 'oidc-role', 'oidc-token']);
  expect(appToken.if).toBe("env.APP_KEY_CONFIGURED == 'true'");
  expect(oidcRole.if).toBe("env.APP_KEY_CONFIGURED != 'true'");
  expect(oidcToken.if).toBe("env.APP_KEY_CONFIGURED != 'true'");

  expect(oidcRole.env).toEqual({
    OWNER: '${{ steps.target.outputs.owner }}',
    ADDR: '${{ secrets.OPENBAO_ADDR }}',
  });
  expect(oidcRole.run).toContain('addr="${ADDR:-${OPENBAO_ADDR:-}}"');
  expect(oidcRole.run).toContain('echo "addr=$addr" >> "$GITHUB_OUTPUT"');
  expect(oidcRole.run).toContain('echo "role=openhands-write-${OWNER,,}" >> "$GITHUB_OUTPUT"');

  expect(oidcToken.uses).toBe('hashicorp/vault-action@892a26828f195e65540a40b4768ae4571f51ebfc');
  expect(oidcToken.with).toMatchObject({
    url: '${{ steps.oidc-role.outputs.addr }}',
    method: 'jwt',
    path: 'github-actions',
    role: '${{ steps.oidc-role.outputs.role }}',
    jwtGithubAudience: 'https://github.com/${{ steps.target.outputs.owner }}',
    exportEnv: false,
    exportToken: false,
  });
  expect(oidcToken.with.secrets.trim()).toBe('github/token/${{ steps.oidc-role.outputs.role }} token | GITHUB_TOKEN ;');

  const fallback = '${{ steps.oidc-token.outputs.GITHUB_TOKEN || steps.app-token.outputs.token }}';
  const appTokenConsumers = [];
  const collect = (value) => {
    if (typeof value === 'string') {
      if (value.includes('steps.app-token.outputs.token')) appTokenConsumers.push(value);
    } else if (Array.isArray(value)) {
      value.forEach(collect);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(collect);
    }
  };
  collect(job.steps.slice(3));
  expect(appTokenConsumers.length).toBeGreaterThan(0);
  expect(appTokenConsumers.every((value) => value === fallback)).toBe(true);
});

test('the outcome step receives a freshly minted token after the agent', () => {
  const appToken = job.steps.find((step) => step.id === 'app-token');
  const oidcToken = job.steps.find((step) => step.id === 'oidc-token');
  const appTokenFinal = job.steps.find((step) => step.id === 'app-token-final');
  const oidcTokenFinal = job.steps.find((step) => step.id === 'oidc-token-final');
  const finalStep = job.steps.at(-1);

  expect(job.steps.filter((step) => ['app-token-final', 'oidc-token-final'].includes(step.id)).map((step) => step.id))
    .toEqual(['app-token-final', 'oidc-token-final']);
  expect(job.steps.indexOf(appTokenFinal)).toBe(job.steps.length - 3);
  expect(job.steps.indexOf(oidcTokenFinal)).toBe(job.steps.length - 2);
  expect(job.steps.indexOf(oidcTokenFinal) + 1).toBe(job.steps.indexOf(finalStep));

  expect(appTokenFinal.if).toBe("always() && steps.precheck.outputs.run_agent == 'true' && env.APP_KEY_CONFIGURED == 'true'");
  expect(oidcTokenFinal.if).toBe("always() && steps.precheck.outputs.run_agent == 'true' && env.APP_KEY_CONFIGURED != 'true'");
  expect(appTokenFinal.uses).toBe(appToken.uses);
  expect(appTokenFinal.with).toEqual(appToken.with);
  expect(oidcTokenFinal.uses).toBe(oidcToken.uses);
  expect(oidcTokenFinal.with).toEqual(oidcToken.with);

  expect(finalStep.if).toBe("always() && steps.precheck.outputs.run_agent == 'true'");
  expect(finalStep.env.GH_TOKEN).toBe('${{ steps.oidc-token-final.outputs.GITHUB_TOKEN || steps.app-token-final.outputs.token }}');
});

test('target outputs are used for repository operations and GH_REPO', () => {
  const firstCheckout = job.steps.find((step) => step.uses?.startsWith('actions/checkout@'));
  expect(firstCheckout.with.repository).toBe('${{ steps.target.outputs.repository }}');

  const vaultSteps = job.steps.filter((step) => step.uses === 'hashicorp/vault-action@892a26828f195e65540a40b4768ae4571f51ebfc');
  expect(vaultSteps).toHaveLength(2);
  expect(vaultSteps.every((step) => step.with.jwtGithubAudience === 'https://github.com/${{ steps.target.outputs.owner }}')).toBe(true);
  expect(job.steps.find((step) => step.id === 'prompt').env.REPOSITORY).toBe('${{ steps.target.outputs.repository }}');

  const ghSteps = job.steps.filter((step) => typeof step.run === 'string' && /\bgh\b/.test(step.run));
  expect(ghSteps.length).toBeGreaterThan(0);
  expect(ghSteps.every((step) => step.env.GH_REPO === '${{ steps.target.outputs.repository }}')).toBe(true);
});

test('the outcome step applies the two outcome labels', () => {
  const finalStep = job.steps.at(-1);
  expect(finalStep.run).toContain('--add-label openhands:mergeable');
  expect(finalStep.run).toContain('--add-label openhands:blocked,needs-lead');
  expect(finalStep.run).toContain('elif [[ "$outcome" == blocked ]]');
});

test('the workflow jq expressions evaluate precheck and final outcomes', () => {
  const source = readFileSync('.github/workflows/openhands-pr-fix.yml', 'utf8');
  const extract = (jsonFields) => {
    const match = source.match(new RegExp(`--json ${jsonFields} --jq '([^']+)'`));
    expect(match).not.toBeNull();
    return match[1];
  };
  const precheck = extract('state,isCrossRepository,mergeable,mergeStateStatus,statusCheckRollup,labels');
  const final = extract('state,mergeable,statusCheckRollup');
  const evaluate = (expression, input, manual) => {
    let result;
    try {
      result = Bun.spawnSync(['jq', '-r', expression], {
        env: { ...process.env, MANUAL: manual ? 'true' : 'false' },
        stdin: Buffer.from(JSON.stringify(input)),
      });
    } catch (error) {
      throw new Error(`jq is required to evaluate workflow expressions: ${error.message}`);
    }
    if (result.exitCode !== 0) {
      throw new Error(`jq failed to evaluate workflow expression: ${Buffer.from(result.stderr).toString().trim()}`);
    }
    return Buffer.from(result.stdout).toString().trim();
  };
  const conflicted = {
    state: 'OPEN',
    isCrossRepository: false,
    mergeable: 'CONFLICTING',
    mergeStateStatus: 'DIRTY',
    statusCheckRollup: [],
    labels: [],
  };
  expect(evaluate(precheck, conflicted, false)).toBe('true');
  expect(evaluate(precheck, { ...conflicted, labels: [{ name: 'openhands:blocked' }] }, false)).toBe('false');
  expect(evaluate(precheck, conflicted, true)).toBe('true');
  expect(evaluate(precheck, { ...conflicted, state: 'CLOSED' }, true)).toBe('false');
  const clean = {
    state: 'OPEN',
    isCrossRepository: false,
    mergeable: 'MERGEABLE',
    mergeStateStatus: 'CLEAN',
    statusCheckRollup: [{ conclusion: 'SUCCESS' }],
    labels: [],
  };
  expect(evaluate(precheck, clean, false)).toBe('false');
  expect(evaluate(precheck, { ...clean, statusCheckRollup: [{ conclusion: 'failure' }] }, false)).toBe('true');
  expect(evaluate(final, {
    state: 'OPEN',
    mergeable: 'MERGEABLE',
    statusCheckRollup: [{ conclusion: 'SUCCESS' }, { conclusion: null, state: 'PENDING' }],
  }, false)).toBe('mergeable');
  expect(evaluate(final, { state: 'OPEN', mergeable: 'MERGEABLE', statusCheckRollup: [{ conclusion: 'FAILURE' }] }, false)).toBe('blocked');
  expect(evaluate(final, { state: 'OPEN', mergeable: 'CONFLICTING', statusCheckRollup: [] }, false)).toBe('blocked');
  expect(evaluate(final, { state: 'MERGED', mergeable: 'UNKNOWN', statusCheckRollup: [] }, false)).toBe('merged');
});
