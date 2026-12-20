const { expect, test } = require('bun:test');
const { readFileSync } = require('node:fs');

const workflow = Bun.YAML.parse(readFileSync('.github/workflows/openhands-pr-fix-scoped.yml', 'utf8'));
const trigger = workflow.on ?? workflow[true];
const job = workflow.jobs['openhands-pr-fix'];
const dispatchWorkflow = Bun.YAML.parse(readFileSync('.github/workflows/openhands-pr-fix-dispatch.yml', 'utf8'));
const scriptDir = '.github/scripts/openhands-pr-fix';

// A step whose run line calls one of this workflow's scripts is tested against that script's text.
const stepText = (step) => {
  const match = step.run?.match(/\.github\/scripts\/openhands-pr-fix\/([\w-]+\.sh)"?\s*$/);
  return match ? readFileSync(`${scriptDir}/${match[1]}`, 'utf8') : (step.run ?? '');
};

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
  const target = job.steps.find((step) => step.id === 'target');
  expect(target.id).toBe('target');
  expect(job.steps.indexOf(target)).toBeLessThan(job.steps.findIndex((step) => step.id === 'app-token'));
  expect(target.env).toEqual({ TARGET: '${{ inputs.repository || github.repository }}' });
  const text = stepText(target);
  expect(text).toContain('if [[ ! "$TARGET" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then');
  expect(text).toContain('echo "::error::Invalid repository target; expected owner/name" >&2');
  expect(text).toContain('owner="${TARGET%%/*}"');
  expect(text).toContain('name="${TARGET#*/}"');
  expect(text).toContain("printf 'repository=%s\\n' \"$TARGET\"");
  expect(text).toContain("printf 'owner=%s\\n' \"$owner\"");
  expect(text).toContain("printf 'name=%s\\n' \"$name\"");
  expect(text).not.toContain('${{');
});

test('central dispatch retains all inputs and fails with target-repository guidance without credentials', () => {
  const trigger = dispatchWorkflow.on ?? dispatchWorkflow[true];
  const job = dispatchWorkflow.jobs.fix;
  expect(Object.keys(trigger)).toEqual(['workflow_dispatch']);
  expect(trigger.workflow_dispatch.inputs).toEqual({
    repository: { description: 'Target repository as owner/name', type: 'string', required: true },
    pr: { description: 'Pull request number to fix', type: 'number', required: true },
    time_limit_minutes: { description: 'Agent time limit in minutes (0 uses the default)', type: 'number', default: 0 },
    model: { description: 'Router role the agent uses', type: 'string', default: 'review-local' },
  });
  expect(dispatchWorkflow.permissions).toEqual({});
  expect(Object.keys(dispatchWorkflow.jobs)).toEqual(['fix']);
  expect(Object.keys(job)).toEqual(['runs-on', 'timeout-minutes', 'steps']);
  expect(job['runs-on']).toBe('ubuntu-latest');
  expect(job['timeout-minutes']).toBe(1);
  expect(job.steps).toHaveLength(1);
  expect(Object.keys(job.steps[0])).toEqual(['name', 'run']);
  expect(JSON.stringify(dispatchWorkflow)).not.toContain('secrets.');
  expect(JSON.stringify(dispatchWorkflow)).not.toContain('id-token');
  const result = Bun.spawnSync(['bash', '-e', '-c', job.steps[0].run]);
  expect(result.exitCode).toBe(1);
  expect(Buffer.from(result.stdout).toString()).toBe(
    '::error::Central repair dispatch is disabled. Run the repair workflow from the Actions tab in the target repository.\n',
  );
  expect(Buffer.from(result.stderr).toString()).toBe('');
});

test('the pull request number is resolved once before checkout and reused by later steps', () => {
  const precheck = job.steps.find((step) => step.id === 'precheck');
  expect(workflow.concurrency.group).toBe('openhands-pr-fix-${{ inputs.repository || github.repository }}-${{ inputs.pr || inputs.head_branch }}');
  expect(precheck.env.PR_NUMBER).toBe('${{ inputs.pr }}');
  expect(precheck.env.HEAD_BRANCH).toBe('${{ inputs.head_branch }}');
  const text = stepText(precheck);
  expect(text.split('\n').filter((line) => !line.startsWith('#')).slice(0, 2)).toEqual([
    'set -euo pipefail',
    'if [[ "$PR_NUMBER" == "0" || -z "$PR_NUMBER" ]]; then',
  ]);
  expect(text).toContain('PR_NUMBER="$(gh pr view "$HEAD_BRANCH" --json number --jq .number)"');
  expect(text).toContain('printf \'pr_number=%s\\n\' "$PR_NUMBER" >> "$GITHUB_OUTPUT"');
  expect(text).toContain('::error::Provide either pr or head_branch');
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

test('fixer scripts are checked out inside the workspace before and after target cleanup', () => {
  const bootstrap = job.steps.find((step) => step.id === 'scripts');
  const targetCheckout = job.steps.find((step) => step.uses?.startsWith('actions/checkout@') && step.with?.repository === '${{ steps.target.outputs.repository }}');
  const scriptsAfterTarget = job.steps.find((step) => step.id === 'scripts-after-target');
  const precheck = job.steps.find((step) => step.id === 'precheck');

  expect(bootstrap.with).toMatchObject({
    repository: 'JacobPEvans/.github-ai',
    ref: "${{ fromJSON(toJSON(job))['workflow_sha'] }}",
    'sparse-checkout': '.github/scripts/openhands-pr-fix',
    'sparse-checkout-cone-mode': false,
    path: '.ai-workflows',
    'persist-credentials': false,
  });
  expect(job.steps.indexOf(bootstrap)).toBeLessThan(job.steps.indexOf(targetCheckout));
  expect(targetCheckout.with.clean ?? true).toBe(true);

  expect(scriptsAfterTarget.uses).toBe(bootstrap.uses);
  expect(scriptsAfterTarget.with).toMatchObject({
    repository: 'JacobPEvans/.github-ai',
    ref: "${{ fromJSON(toJSON(job))['workflow_sha'] }}",
    path: '.ai-workflows',
    'persist-credentials': false,
    token: '${{ github.token }}',
  });
  expect(scriptsAfterTarget.with['sparse-checkout']).toContain('.github/scripts');
  expect(job.steps.indexOf(targetCheckout)).toBeLessThan(job.steps.indexOf(scriptsAfterTarget));
  expect(job.steps.indexOf(scriptsAfterTarget)).toBeLessThan(job.steps.indexOf(precheck));

  const scriptSteps = job.steps.filter((step) => step.run?.includes('/openhands-pr-fix/'));
  expect(scriptSteps.length).toBeGreaterThan(0);
  for (const step of scriptSteps) {
    const checkout = ['target', 'oidc-role'].includes(step.id) ? bootstrap : scriptsAfterTarget;
    expect(step.run.startsWith('bash ".ai-workflows/.github/scripts/openhands-pr-fix/')).toBe(true);
    expect(job.steps.indexOf(checkout)).toBeLessThan(job.steps.indexOf(step));
  }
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
  expect(oidcToken.if).toBe("env.APP_KEY_CONFIGURED != 'true' && steps.oidc-login.outcome == 'success'");

  expect(oidcRole.env).toEqual({
    TARGET: '${{ steps.target.outputs.repository }}',
    CANONICAL_REPOSITORY: '${{ github.repository }}',
    REPOSITORY_ID: '${{ github.repository_id }}',
    ADDR: '${{ secrets.OPENBAO_ADDR }}',
  });
  expect(oidcRole.uses).toBe('actions/github-script@3a2844b7e9c422d3c10d287c895573f7108da1b3');
  expect(oidcRole.run).toBeUndefined();
  const login = job.steps.find((step) => step.id === 'oidc-login');
  expect(login.uses).toBe('hashicorp/vault-action@892a26828f195e65540a40b4768ae4571f51ebfc');
  expect(login.with).toEqual({
    url: '${{ steps.oidc-role.outputs.addr }}',
    method: 'jwt',
    path: 'github-actions',
    role: '${{ steps.oidc-role.outputs.role }}',
    jwtGithubAudience: 'https://github.com/${{ github.repository_owner }}',
    exportEnv: false,
    exportToken: false,
    outputToken: true,
  });
  expect(oidcToken.uses).toBe('actions/github-script@3a2844b7e9c422d3c10d287c895573f7108da1b3');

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
  collect(job.steps.slice(3).filter((step) => step.id !== 'app-verify'));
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
  expect(job.steps.indexOf(appTokenFinal)).toBe(job.steps.length - 5);
  expect(job.steps.indexOf(oidcTokenFinal)).toBe(job.steps.length - 2);
  expect(job.steps.indexOf(oidcTokenFinal) + 1).toBe(job.steps.indexOf(finalStep));

  expect(appTokenFinal.if).toBe("always() && steps.precheck.outputs.run_agent == 'true' && steps.scripts-before-final-token.outcome == 'success' && env.APP_KEY_CONFIGURED == 'true'");
  expect(oidcTokenFinal.if).toBe("always() && steps.precheck.outputs.run_agent == 'true' && steps.scripts-before-final-token.outcome == 'success' && env.APP_KEY_CONFIGURED != 'true' && steps.oidc-login-final.outcome == 'success'");
  expect(appTokenFinal.uses).toBe(appToken.uses);
  expect(appTokenFinal.with).toEqual(appToken.with);
  expect(oidcTokenFinal.uses).toBe(oidcToken.uses);
  expect(oidcTokenFinal.with).toEqual(oidcToken.with);

  expect(finalStep.if).toBe("always() && steps.precheck.outputs.run_agent == 'true' && (steps.oidc-token-final.outcome == 'success' || steps.app-verify-final.outcome == 'success')");
  expect(finalStep.env.GH_TOKEN).toBe('${{ steps.oidc-token-final.outputs.GITHUB_TOKEN || steps.app-token-final.outputs.token }}');
});

test('target outputs are used for repository operations and GH_REPO', () => {
  const targetCheckout = job.steps.find((step) => step.uses?.startsWith('actions/checkout@') && step.with?.repository === '${{ steps.target.outputs.repository }}');
  expect(targetCheckout.with.repository).toBe('${{ steps.target.outputs.repository }}');

  const vaultSteps = job.steps.filter((step) => step.uses === 'hashicorp/vault-action@892a26828f195e65540a40b4768ae4571f51ebfc');
  expect(vaultSteps).toHaveLength(2);
  expect(vaultSteps.every((step) => step.with.jwtGithubAudience === 'https://github.com/${{ github.repository_owner }}')).toBe(true);
  expect(job.steps.find((step) => step.id === 'prompt').env.REPOSITORY).toBe('${{ steps.target.outputs.repository }}');

  const ghSteps = job.steps.filter((step) => typeof step.run === 'string' && /\bgh\b/.test(stepText(step)));
  expect(ghSteps.length).toBeGreaterThan(0);
  expect(ghSteps.every((step) => step.env.GH_REPO === '${{ steps.target.outputs.repository }}')).toBe(true);
});

test('the outcome step applies the two outcome labels', () => {
  const finalText = stepText(job.steps.at(-1));
  expect(finalText).toContain('--add-label openhands:mergeable');
  expect(finalText).toContain('--add-label openhands:blocked,needs:lead');
  expect(finalText).toContain('elif [[ "$outcome" == blocked ]]');
});

test('the workflow jq expressions evaluate precheck and final outcomes', () => {
  const extract = (jsonFields) => {
    const match = source.match(new RegExp(`--json ${jsonFields} --jq '([^']+)'`));
    expect(match).not.toBeNull();
    return match[1];
  };
  const source = [`${scriptDir}/precheck.sh`, `${scriptDir}/report-outcome.sh`]
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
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

test('compatibility wrapper forwards the complete interface to the scoped identity', () => {
  const wrapper = Bun.YAML.parse(readFileSync('.github/workflows/openhands-pr-fix.yml', 'utf8'));
  expect(wrapper.on).toEqual(workflow.on);
  expect(wrapper.concurrency).toBeUndefined();
  expect(Object.keys(wrapper.jobs)).toEqual(['openhands-pr-fix']);
  const call = wrapper.jobs['openhands-pr-fix'];
  expect(Object.keys(call)).toEqual(['permissions', 'uses', 'with', 'secrets']);
  expect(call.permissions).toEqual({ contents: 'read', 'id-token': 'write' });
  expect(call.uses).toBe('./.github/workflows/openhands-pr-fix-scoped.yml');
  expect(call.with).toEqual(Object.fromEntries(Object.keys(trigger.workflow_call.inputs).map((name) => [name, '${{ inputs.' + name + ' }}'])));
  expect(call.secrets).toEqual(Object.fromEntries(Object.keys(trigger.workflow_call.secrets).map((name) => [name, '${{ secrets.' + name + ' }}'])));
  for (const step of job.steps.filter((step) => step.with?.repository === 'JacobPEvans/.github-ai')) {
    expect(step.with.ref).toBe("${{ fromJSON(toJSON(job))['workflow_sha'] }}");
    expect(step.with.ref).not.toContain('github.ref');
  }
});

test('login tokens are confined to the two mint steps and final login matches initial login', () => {
  const initial = job.steps.find((step) => step.id === 'oidc-login');
  const final = job.steps.find((step) => step.id === 'oidc-login-final');
  expect(final.with).toEqual(initial.with);
  expect(final.if).toBe("always() && steps.precheck.outputs.run_agent == 'true' && steps.scripts-before-final-token.outcome == 'success' && env.APP_KEY_CONFIGURED != 'true'");
  const consumers = job.steps.filter((step) => JSON.stringify(step).includes('outputs.vault_token'));
  expect(consumers.map((step) => step.id)).toEqual(['oidc-token', 'oidc-token-final']);
  for (const step of consumers) {
    const suffix = step.id.endsWith('-final') ? '-final' : '';
    expect(step.env.BAO_TOKEN).toBe('${{ steps.oidc-login' + suffix + '.outputs.vault_token }}');
    expect(step.env.REPOSITORY_ID).toBe('${{ github.repository_id }}');
  }
});

const tokenModule = require('../.github/scripts/openhands-pr-fix/repository-token.js');
const revokeRequest = { url: 'https://bao.example/v1/auth/token/revoke-self', options: {
  method: 'POST', redirect: 'error',
  headers: { 'X-Vault-Token': 'login-fixture', 'Content-Type': 'application/json' },
} };

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
async function runMint(overrides = {}) {
  const calls = [], masks = [], outputs = [];
  const env = { TARGET: 'example/project', REPOSITORY_ID: '123', BAO_ADDR: 'https://bao.example', BAO_TOKEN: 'login-fixture', ...overrides.env };
  const core = { setSecret: (value) => masks.push(value), setOutput: (...args) => outputs.push(args) };
  const fetch = async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith('/revoke-self')) {
      expect(outputs).toEqual([]);
      if (overrides.revokeError) throw new Error('sensitive revoke fixture');
      return { ok: overrides.revokeOK ?? true, status: overrides.revokeStatus ?? 500 };
    }
    if (overrides.fetchError) throw new Error('sensitive response fixture');
    return { ok: overrides.ok ?? true, status: overrides.status, json: async () => {
      if (overrides.jsonError) throw new Error('sensitive JSON fixture');
      return overrides.response ?? { data: { token: 'installation-fixture' } };
    } };
  };
  class MockOctokit {
    constructor(options) {
      calls.push({ auth: options });
      this.rest = { apps: { listReposAccessibleToInstallation: async (params) => {
        calls.push({ params });
        if (overrides.scopeError) throw Object.assign(new Error('sensitive API fixture'), { status: overrides.status });
        return overrides.scope ?? { headers: {}, data: { total_count: 1, repositories: [{ full_name: 'example/project', id: 123 }] } };
      } } };
    }
  }
  const source = job.steps.find((step) => step.id === (overrides.step ?? 'oidc-token')).with.script;
  let error;
  try {
    await new AsyncFunction('require', 'context', 'core', 'getOctokit', source)(
      (path) => {
        expect(path).toBe('./.ai-workflows/.github/scripts/openhands-pr-fix/repository-token.js');
        return { mint: (args) => tokenModule.mint({ ...args, env, fetchImpl: fetch }) };
      },
      { repo: { owner: 'example', repo: 'project' } }, core, (token, options) => new MockOctokit({ auth: token, ...options }),
    );
  } catch (caught) { error = caught; }
  return { calls, masks, outputs, error };
}

for (const step of ['oidc-token', 'oidc-token-final']) {
  test(`${step} POSTs one repository and exact permissions, then verifies installation scope before output`, async () => {
    const result = await runMint({ step });
    expect(result.error).toBeUndefined();
    expect(result.calls).toEqual([
      { url: 'https://bao.example/v1/github/token', options: {
        method: 'POST', redirect: 'error',
        headers: { 'X-Vault-Token': 'login-fixture', 'Content-Type': 'application/json' },
        body: JSON.stringify({ org_name: 'example', repositories: 'project', permissions: {
          actions: 'read', checks: 'read', contents: 'write', metadata: 'read', pull_requests: 'write',
        } }),
      } },
      { auth: { auth: 'installation-fixture', request: { redirect: 'error' } } },
      { params: { per_page: 100, request: { redirect: 'error' } } },
      revokeRequest,
    ]);
    expect(result.masks).toEqual(['installation-fixture']);
    expect(result.outputs).toEqual([['GITHUB_TOKEN', 'installation-fixture']]);
  });
  for (const [name, overrides] of Object.entries({
    denied: { ok: false },
    redirect: { fetchError: true },
    invalidJSON: { jsonError: true },
    missing: { response: { data: {} } },
    empty: { response: { data: { token: ' ' } } },
    invalidType: { response: { data: { token: 42 } } },
    scopeDenied: { scopeError: true },
    noRepositories: { scope: { headers: {}, data: { total_count: 0, repositories: [] } } },
    ambiguous: { scope: { headers: {}, data: { total_count: 2, repositories: [{ full_name: 'example/project', id: 123 }] } } },
    wrongRepository: { scope: { headers: {}, data: { total_count: 1, repositories: [{ full_name: 'example/other', id: 123 }] } } },
    wrongId: { scope: { headers: {}, data: { total_count: 1, repositories: [{ full_name: 'example/project', id: 456 }] } } },
    pagination: { scope: { headers: { link: 'next-page' }, data: { total_count: 1, repositories: [{ full_name: 'example/project', id: 123 }] } } },
  })) {
    test(`${step} fails closed without output: ${name}`, async () => {
      const result = await runMint({ step, ...overrides });
      expect(result.error?.message).toBe('Scoped repository token mint or verification failed');
      expect(result.outputs).toEqual([]);
      expect(result.calls.at(-1)).toEqual(revokeRequest);
    });
  }
}

for (const env of [
  { TARGET: 'example/other' }, { TARGET: 'Example/project' }, { TARGET: 'example/project\n' },
  ...['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy', 'NODE_USE_ENV_PROXY', 'GLOBAL_AGENT_HTTP_PROXY', 'GLOBAL_AGENT_HTTPS_PROXY'].map((name) => ({ [name]: 'proxy-fixture' })),
  { BAO_ADDR: 'invalid' }, { BAO_ADDR: 'http://bao.example' }, { BAO_ADDR: 'https://user:password@bao.example' },
  { BAO_ADDR: 'https://bao.example/path' }, { BAO_ADDR: 'https://bao.example?query=1' },
  { BAO_ADDR: 'https://bao.example/#fragment' }, { BAO_TOKEN: '' },
]) {
  test(`mint rejects invalid target/address/login before POST: ${JSON.stringify(env)}`, async () => {
    const result = await runMint({ env });
    expect(result.error).toBeInstanceOf(Error);
    expect(result.calls).toEqual(env.TARGET ? [revokeRequest] : []);
    expect(result.outputs).toEqual([]);
  });
}

test('resolver uses the action runtime, deriving only repository-ID roles before writing outputs', async () => {
  const step = job.steps.find((step) => step.id === 'oidc-role');
  const run = new AsyncFunction('require', 'core', step.with.script);
  const cases = [
    [{}, true],
    ...['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy', 'NODE_USE_ENV_PROXY', 'GLOBAL_AGENT_HTTP_PROXY', 'GLOBAL_AGENT_HTTPS_PROXY'].map((name) => [{ [name]: 'proxy-fixture' }, false]),
    [{ TARGET: 'example/other' }, false], [{ TARGET: 'Example/project' }, false],
    [{ TARGET: 'example/project\n' }, false], [{ CANONICAL_REPOSITORY: '' }, false],
    ...['', '0', '-1', '12.3', '123\n', 'abc'].map((REPOSITORY_ID) => [{ REPOSITORY_ID }, false]),
    ...['', 'http://bao.example', 'https://user@bao.example', 'https://bao.example/path', 'https://bao.example\nrole=other'].map((ADDR) => [{ ADDR }, false]),
  ];
  for (const [overrides, valid] of cases) {
    const outputs = [];
    const env = { TARGET: 'example/project', CANONICAL_REPOSITORY: 'example/project',
      REPOSITORY_ID: '123', ADDR: 'https://bao.example', ...overrides };
    const invocation = run((path) => {
      expect(path).toBe('./.ai-workflows/.github/scripts/openhands-pr-fix/repository-token.js');
      return { resolveRole: () => tokenModule.resolveRole(env) };
    }, { setOutput: (...args) => outputs.push(args) });
    if (valid) {
      await expect(invocation).resolves.toBeUndefined();
      expect(outputs).toEqual([['addr', 'https://bao.example'], ['role', 'openhands-write-repo-123']]);
    } else {
      await expect(invocation).rejects.toThrow();
      expect(outputs).toEqual([]);
    }
  }
  expect(require('node:fs').existsSync(`${scriptDir}/resolve-oidc-role.sh`)).toBe(false);
  expect(readFileSync(`${scriptDir}/repository-token.js`, 'utf8')).not.toContain('require.main');
});

for (const suffix of ['', '-final']) {
  test(`App token${suffix} verifies one exact target before consumers, including cross-repository callers`, async () => {
    const verify = job.steps.find((step) => step.id === `app-verify${suffix}`);
    const mint = job.steps.find((step) => step.id === `app-token${suffix}`);
    expect(verify.with['github-token']).toBe('${{ steps.app-token' + suffix + '.outputs.token }}');
    expect(verify.env).toEqual({ TARGET: '${{ steps.target.outputs.repository }}' });
    expect(job.steps.indexOf(verify)).toBe(job.steps.indexOf(mint) + 1);
    const consumer = suffix ? job.steps.at(-1) : job.steps.find((step) => step.with?.repository === '${{ steps.target.outputs.repository }}');
    expect(job.steps.indexOf(verify)).toBeLessThan(job.steps.indexOf(consumer));
    expect(verify.with.script).toBe(job.steps.find((step) => step.id === 'app-verify').with.script);
    const execute = new AsyncFunction('require', 'github', verify.with.script);
    const run = (process, github) => execute((path) => {
      expect(path).toBe('./.ai-workflows/.github/scripts/openhands-pr-fix/repository-token.js');
      return { verifyApp: (args) => tokenModule.verifyApp({ ...args, env: process.env }) };
    }, github);
    const repository = { full_name: 'another/project', id: 999 };
    for (const [response, valid] of [
      [{ headers: {}, data: { total_count: 1, repositories: [repository] } }, true],
      [{ headers: {}, data: { total_count: 2, repositories: [repository, repository] } }, false],
      [{ headers: {}, data: { total_count: 0, repositories: [] } }, false],
      [{ headers: {}, data: { total_count: 1, repositories: [{ full_name: 'example/project' }] } }, false],
      [{ headers: { link: 'next' }, data: { total_count: 1, repositories: [repository] } }, false],
      [null, false],
    ]) {
      const invocation = run({ env: { TARGET: 'another/project' } }, { rest: { apps: { listReposAccessibleToInstallation: async (params) => {
        expect(params).toEqual({ per_page: 100, request: { redirect: 'error' } });
        if (!response) throw new Error('sensitive API fixture');
        return response;
      } } } });
      if (valid) await expect(invocation).resolves.toBeUndefined();
      else await expect(invocation).rejects.toThrow('Scoped repository token verification failed');
    }
    await expect(run({ env: { TARGET: 'another/project', HTTPS_PROXY: 'proxy-fixture' } }, {})).rejects.toThrow('Credential requests require a direct connection');
  });
}

for (const step of ['oidc-token', 'oidc-token-final']) {
  for (const [name, options, expected] of [
    ['mint denied', { ok: false, status: 403 }, 'Scoped repository token mint or verification failed (HTTP 403)'],
    ['installation API denied', { scopeError: true, status: 401 }, 'Scoped repository token mint or verification failed (HTTP 401)'],
    ['revoke denied after success', { revokeOK: false, revokeStatus: 403 }, 'OpenBao login token revocation failed (HTTP 403)'],
    ['revoke failure after denial', { ok: false, status: 403, revokeOK: false, revokeStatus: 500 }, 'OpenBao login token revocation failed (HTTP 500)'],
    ['revoke redirect after success', { revokeError: true }, 'OpenBao login token revocation failed'],
    ['revoke network failure after mint failure', { fetchError: true, revokeError: true }, 'OpenBao login token revocation failed'],
    ['untrusted status text', { ok: false, status: 'secret-fixture' }, 'Scoped repository token mint or verification failed'],
    ['out-of-range status', { ok: false, status: 999 }, 'Scoped repository token mint or verification failed'],
    ['invalid ID', { env: { REPOSITORY_ID: 'bad' } }, 'Scoped repository token mint or verification failed'],
  ]) {
    test(`${step} always revokes and fails closed without output: ${name}`, async () => {
      const result = await runMint({ step, ...options });
      expect(result.error?.message).toBe(expected);
      expect(result.calls.at(-1)).toEqual(revokeRequest);
      expect(result.outputs).toEqual([]);
      expect(result.error?.message).not.toContain('fixture');
    });
  }
}

test('App verification reports numeric HTTP status only', async () => {
  for (const [status, suffix] of [[403, ' (HTTP 403)'], ['secret-fixture', ''], [999, '']]) {
    await expect(tokenModule.verifyApp({ env: {}, github: { rest: { apps: {
      listReposAccessibleToInstallation: async () => { throw Object.assign(new Error('sensitive body fixture'), { status }); },
    } } } })).rejects.toThrow(`Scoped repository token verification failed${suffix}`);
  }
});

test('initial and final steps share one module, restored from the workflow release before final credentials', () => {
  const restore = job.steps.find((step) => step.id === 'scripts-before-final-token');
  expect(restore.with).toMatchObject({
    repository: 'JacobPEvans/.github-ai',
    ref: "${{ fromJSON(toJSON(job))['workflow_sha'] }}",
    path: '.ai-workflows',
    token: '${{ github.token }}',
    'persist-credentials': false,
    'sparse-checkout': '.github/scripts/openhands-pr-fix',
  });
  expect(restore.with.clean ?? true).toBe(true);
  expect(restore.if).toBe("always() && steps.precheck.outputs.run_agent == 'true'");
  const agent = job.steps.findIndex((step) => step.uses === './.ai-workflows/.github/actions/run-ai-agent');
  expect(job.steps.indexOf(restore)).toBeGreaterThan(agent);
  for (const id of ['app-token-final', 'app-verify-final', 'oidc-login-final', 'oidc-token-final']) {
    const step = job.steps.find((step) => step.id === id);
    expect(job.steps.indexOf(restore)).toBeLessThan(job.steps.indexOf(step));
    expect(step.if).toContain("steps.scripts-before-final-token.outcome == 'success'");
  }
  for (const id of ['oidc-token', 'app-verify']) {
    expect(job.steps.find((step) => step.id === id).with.script)
      .toBe(job.steps.find((step) => step.id === `${id}-final`).with.script);
  }
  const moduleText = readFileSync(`${scriptDir}/repository-token.js`, 'utf8');
  const allText = readFileSync('.github/workflows/openhands-pr-fix-scoped.yml', 'utf8') + moduleText;
  expect(allText.match(/GLOBAL_AGENT_HTTP_PROXY/g)).toHaveLength(1);
  expect(allText.match(/\/v1\/github\/token/g)).toHaveLength(1);
  expect(allText.match(/listReposAccessibleToInstallation/g)).toHaveLength(1);
});
