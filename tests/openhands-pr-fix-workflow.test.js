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

test('uses the App token or the OpenBao OIDC token for the PR fixer', () => {
  expect(trigger.workflow_call.secrets.OPENBAO_ADDR).toEqual({ required: false });
  expect(job.permissions).toEqual({ contents: 'read', 'id-token': 'write' });
  expect(job.env).toEqual({ APP_KEY_CONFIGURED: "${{ secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY != '' }}" });

  const [appToken, oidcRole, oidcToken] = job.steps;
  expect([appToken.id, oidcRole.id, oidcToken.id]).toEqual(['app-token', 'oidc-role', 'oidc-token']);
  expect(appToken.if).toBe("env.APP_KEY_CONFIGURED == 'true'");
  expect(oidcRole.if).toBe("env.APP_KEY_CONFIGURED != 'true'");
  expect(oidcToken.if).toBe("env.APP_KEY_CONFIGURED != 'true'");

  expect(oidcRole.env).toEqual({
    OWNER: '${{ github.repository_owner }}',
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
    jwtGithubAudience: 'https://github.com/${{ github.repository_owner }}',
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

test('the outcome step applies the two outcome labels', () => {
  const finalStep = job.steps.at(-1);
  expect(finalStep.run).toContain('--add-label openhands:mergeable');
  expect(finalStep.run).toContain('--add-label openhands:blocked,needs-lead');
});
