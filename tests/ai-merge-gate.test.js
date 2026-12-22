const { expect, test } = require('bun:test');
const { spawnSync } = require('child_process');
const { readFileSync } = require('fs');
const { join } = require('path');

const fixture = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'ai-merge-gate.json'), 'utf8'));
const workflow = (name) => Bun.YAML.parse(readFileSync(join('.github', 'workflows', name), 'utf8'));
const frontdoor = workflow('ai-merge-gate.yml');
const gate = workflow('_ai-merge-gate.yml');
const guardedRunner = "${{ (!github.event.pull_request || github.event.pull_request.head.repo.full_name == github.repository) && inputs.runner_label || 'ubuntu-26.04' }}";
const ignoredCondition = "((github.event.action == 'labeled' || github.event.action == 'unlabeled') && !contains(fromJSON('[\"policy-gate-override\",\"leak-review-override\",\"security-review-override\",\"semantic-review-override\",\"code-review-override\"]'), github.event.label.name))";
const overrideLabels = [
  'policy-gate-override', 'leak-review-override', 'security-review-override',
  'semantic-review-override', 'code-review-override',
];

function ignoredConditionIn(text) {
  const start = text.indexOf("((github.event.action == 'labeled'");
  const end = text.indexOf('github.event.label.name))', start);
  return start === -1 || end === -1 ? '' : text.slice(start, end + 'github.event.label.name))'.length);
}

test('the OIDC entry is the same graph with id-token: write and the fork runner guard on review jobs', () => {
  const oidc = workflow('_ai-merge-gate-oidc.yml');
  const reviews = ['leak', 'security', 'semantic', 'code'];
  for (const job of reviews) {
    expect(gate.jobs[job].permissions).toEqual({ contents: 'read', 'pull-requests': 'write' });
    expect(oidc.jobs[job].permissions).toEqual({ contents: 'read', 'id-token': 'write', 'pull-requests': 'write' });
    expect(oidc.jobs[job].with.runner_label).toBe(guardedRunner);
  }
  const withoutIdToken = structuredClone(oidc.jobs);
  for (const job of reviews) delete withoutIdToken[job].permissions['id-token'];
  for (const job of reviews) withoutIdToken[job].with.runner_label = '${{ inputs.runner_label }}';
  for (const job of ['gitleaks', 'router', 'gate']) {
    expect(withoutIdToken[job]['runs-on']).toBe('ubuntu-26.04');
    withoutIdToken[job]['runs-on'] = gate.jobs[job]['runs-on'];
  }
  expect(withoutIdToken).toEqual(gate.jobs);

  const normalizeRunnerDefault = (workflow) => {
    const normalized = structuredClone(workflow.on);
    normalized.workflow_call.inputs.runner_label.default = '<runner default>';
    normalized.workflow_call.inputs.runner_label.description = '<runner description>';
    return normalized;
  };
  expect(normalizeRunnerDefault(oidc)).toEqual(normalizeRunnerDefault(gate));
  expect(oidc.permissions).toEqual(gate.permissions);
  expect(oidc.concurrency).toEqual(gate.concurrency);
  expect(JSON.stringify(gate)).not.toContain('id-token');
});

test('every reusable gate job skips a closed pull request', () => {
  for (const name of ['_ai-merge-gate.yml', '_ai-merge-gate-oidc.yml']) {
    const reusable = workflow(name);
    for (const [job, config] of Object.entries(reusable.jobs)) {
      if (config.needs === 'router') expect(config.if, `${name}:${job}`).toStartWith("needs.router.outputs.available == 'true'");
      else expect(config.if, `${name}:${job}`).toContain("github.event.action != 'closed'");
    }
  }
});

test('both reusable gates skip unrelated label events without cancelling reviews', () => {
  for (const name of ['_ai-merge-gate.yml', '_ai-merge-gate-oidc.yml']) {
    const reusable = workflow(name);
    const group = reusable.concurrency.group;
    expect(group).toContain(ignoredCondition);
    expect(group).toContain("format('-ignored-{0}', github.run_id)");
    expect(reusable.concurrency['cancel-in-progress']).toBe(true);

    // The review jobs need the router job, so they skip with it.
    const conditions = [group, ...Object.entries(reusable.jobs).filter(([, config]) => config.needs !== 'router').map(([job, config]) => {
      expect(config.if, `${name}:${job}`).toContain(`!${ignoredCondition}`);
      return config.if;
    })].map(ignoredConditionIn);

    for (const condition of conditions) {
      expect(condition).toBe(ignoredCondition);
      expect([...condition.matchAll(/github\.event\.action == '([^']+)'/g)].map((match) => match[1]))
        .toEqual(['labeled', 'unlabeled']);
      for (const label of overrideLabels) expect(condition).toContain(label);
    }
  }
});

test('the public workflow starts the gate for the required pull request events and passes named secrets', () => {
  expect(frontdoor.on.pull_request.types).toEqual(fixture.pull_request_types);
  expect(frontdoor.jobs.gate.with.runner_label).toContain("&& 'review' || 'ubuntu-latest'");
  expect(Object.keys(frontdoor.jobs.gate.secrets).sort()).toEqual([...fixture.router_secrets, 'GH_APP_CLAUDE_BOT_PRIVATE_KEY', 'GITLEAKS_LICENSE_KEY', 'NTFY_BASE_URL'].sort());
});

test('the reusable workflow exposes router and check credentials to its caller', () => {
  const call = gate.on.workflow_call;
  expect(call.inputs.runner_label.default).toBe('ubuntu-24.04');
  expect(fixture.router_secrets.every((name) => call.secrets[name].required === false)).toBe(true);
  expect(call.secrets.NTFY_BASE_URL.required).toBe(false);
  expect(call.secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY.required).toBe(false);
});

test('the OIDC entry defaults hosted jobs to Ubuntu 26.04 and forwards runner overrides', () => {
  const oidc = workflow('_ai-merge-gate-oidc.yml');
  expect(oidc.on.workflow_call.inputs.runner_label.default).toBe('ubuntu-26.04');
  expect(oidc.on.workflow_call.inputs.runner_label.description).toContain('ubuntu-26.04');

  for (const job of ['gitleaks', 'router', 'gate']) {
    expect(oidc.jobs[job]['runs-on']).toBe('ubuntu-26.04');
  }
  for (const job of ['leak', 'security', 'semantic', 'code']) {
    expect(oidc.jobs[job].with.runner_label).toBe(guardedRunner);
  }

  const source = readFileSync(join('.github', 'workflows', '_ai-merge-gate-oidc.yml'), 'utf8');
  expect(source).toMatch(/_ai-merge-gate-oidc\.yml@[0-9a-f]{40} # v2\.\d+\.\d+\n/);
});

test('the standard gate control jobs use hosted Ubuntu 24.04', () => {
  for (const job of ['gitleaks', 'router', 'gate']) {
    expect(gate.jobs[job]['runs-on']).toBe('ubuntu-24.04');
  }
});

test('the three policy reviews use dogfood rubrics, models, and blocking mode', () => {
  for (const { job, rubric, model } of fixture.review_jobs) {
    const review = gate.jobs[job];
    expect(review.uses).toBe('./.github/workflows/policy-gate.yml');
    expect(review.with).toMatchObject({ rubric, model, blocking: true });
    for (const name of [...fixture.router_secrets, 'NTFY_BASE_URL', 'GH_APP_CLAUDE_BOT_PRIVATE_KEY']) {
      expect(review.secrets[name]).toBe('$' + '{{ secrets.' + name + ' }}');
    }
  }
});

test('the code review is advisory and the final check does not wait for it', () => {
  const review = gate.jobs.code;
  expect(review.uses).toBe('./.github/workflows/policy-gate.yml');
  expect(review.with).toMatchObject({ rubric: 'code', model: 'standard', blocking: false });
  expect(review.if).toBe(gate.jobs.semantic.if);
  expect(review.secrets).toEqual(gate.jobs.semantic.secrets);
  expect(gate.jobs.gate.needs).not.toContain('code');
});

test('the leak reviews raise only their completion ceiling to 4000 tokens', () => {
  expect(gate.jobs.leak.with.max_tokens).toBe(4000);
  expect(gate.jobs.leak.with).toMatchObject({ model: 'standard', max_diff_kb: 150 });
  expect(gate.jobs.security.with.max_tokens).toBeUndefined();
  expect(gate.jobs.semantic.with.max_tokens).toBeUndefined();
  expect(workflow('dogfood-leak-review.yml').jobs['leak-review'].with).toMatchObject({
    model: 'standard', max_tokens: 4000, max_diff_kb: 150,
  });
});

test('the deterministic scan is pinned and checks out the full pull request head history', () => {
  const scan = gate.jobs.gitleaks;
  expect(scan.permissions).toEqual({ contents: 'read', 'pull-requests': 'read' });
  const checkout = scan.steps.find((step) => step.uses?.startsWith('actions/checkout@'));
  expect(checkout.with).toMatchObject({
    ref: '${{ github.event.pull_request.head.sha }}',
    'fetch-depth': 0,
    'persist-credentials': false,
  });
  expect(scan.steps.some((step) => step.uses === 'gitleaks/gitleaks-action@e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e')).toBe(true);
});

test('the leak review runs on public repos only', () => {
  expect(gate.jobs.leak.if).toContain('!github.event.repository.private');
  expect(gate.jobs.gitleaks.if ?? '').not.toContain('private');
  expect(gate.jobs.gate.env.REPO_PRIVATE).toBe('$' + '{{ github.event.repository.private }}');
});

test('the gate fails when a pull request closes without merging', () => {
  for (const name of ['_ai-merge-gate.yml', '_ai-merge-gate-oidc.yml']) {
    const reusable = workflow(name);
    const steps = reusable.jobs.gate.steps;
    expect(steps[0].if, `${name}:gate:first step`).toBe('github.event.action == \'closed\'');
    expect(steps[0].run, `${name}:gate:first step`).toContain('exit 1');
    for (const [index, step] of steps.entries()) {
      if (index > 0) expect(step.if, `${name}:gate:step ${index}`).toBeUndefined();
    }
  }
});

test('the final check always runs and passes only when every required review passed', () => {
  const final = gate.jobs.gate;
  const judged = "(github.event.action != 'closed' || !github.event.pull_request.merged) && !" + ignoredCondition;
  expect(final.needs).toEqual(fixture.required_jobs);
  expect(final.if).toBe('${{ always() && ' + judged + ' }}');
  // A skipped job counts as a passed required check, so it must not carry the required name.
  expect(final.name).toBe('${{ ' + judged + " && 'AI Merge Gate' || 'AI Merge Gate (nothing to judge)' }}");
  expect(final.steps[1].run).toContain('copilot');
  const script = final.steps[2].run;

  for (const scenario of fixture.gate_scenarios) {
    const [gitleaks, leak, security, semantic, size] = scenario.results;
    const result = spawnSync('/bin/bash', ['-c', script], {
      encoding: 'utf8',
      env: {
        REPO_PRIVATE: String(scenario.private ?? false),
        GITLEAKS_RESULT: gitleaks,
        LEAK_RESULT: leak,
        SECURITY_RESULT: security,
        SEMANTIC_RESULT: semantic,
        SIZE_RESULT: size,
      },
    });
    expect(result.status, scenario.name).toBe(scenario.exit_code);
  }
});

test('the size gate skips same-repository promotions from develop or promote/<version> into main', () => {
  const condition = workflow('pr-size-gate.yml').jobs['pr-size'].if;
  expect(condition).toContain("startsWith(github.event.pull_request.head.ref, 'promote/')");
  expect(condition).toContain("github.event.pull_request.head.ref == 'develop'");
  expect(condition).toContain('github.event.pull_request.head.repo.full_name == github.repository');
  expect(condition).toContain("github.event.pull_request.base.ref == 'main'");
});
