const { expect, test } = require('bun:test');
const { spawnSync } = require('child_process');
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

const fixture = JSON.parse(readFileSync(join(__dirname, 'fixtures', 'ai-merge-gate.json'), 'utf8'));
const workflow = (name) => Bun.YAML.parse(readFileSync(join('.github', 'workflows', name), 'utf8'));
const frontdoor = workflow('ai-merge-gate.yml');
const gate = workflow('_ai-merge-gate.yml');
const guardedRunner = "${{ (!github.event.pull_request || github.event.pull_request.head.repo.full_name == github.repository) && inputs.runner_label || 'ubuntu-26.04' }}";
const poolWhenPrivate = (hosted) => `\${{ github.event.repository.private && contains(fromJSON('["dryvist","jpe-ai-agents","jpe-ansible","jpe-nix","jpe-opentofu","jpe-private"]'), github.repository_owner) && 'review' || '${hosted}' }}`;

test('the size gate and the scope classifier take a hosted runner only in a public repository', () => {
  expect(workflow('pr-size-gate.yml').jobs['pr-size']['runs-on']).toBe(poolWhenPrivate('ubuntu-24.04'));
  expect(workflow('scope-classify.yml').jobs.scope['runs-on']).toBe(poolWhenPrivate('ubuntu-26.04'));
});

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
    expect(withoutIdToken[job]['runs-on']).toBe(poolWhenPrivate('ubuntu-26.04'));
    expect(gate.jobs[job]['runs-on']).toBe(poolWhenPrivate('ubuntu-24.04'));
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
      if ([config.needs].flat().includes('router')) expect(config.if, `${name}:${job}`).toContain('needs.router.');
      else expect(config.if, `${name}:${job}`).toContain("github.event.action != 'closed'");
    }
  }
});

test('the run of a label that overrides nothing waits and repeats only an earlier pass of the commit', () => {
  const { concurrency, jobs } = gate;
  expect(concurrency.group).toBe('ai-merge-gate-${{ github.repository }}-${{ github.event.pull_request.number || github.run_id }}');
  expect(concurrency['cancel-in-progress']).toBe("${{ !endsWith(github.event.action, 'labeled') || endsWith(github.event.label.name, '-override') }}");
  for (const [job, config] of Object.entries(jobs)) {
    if (!['router', 'gate'].includes(job)) expect(config.if, job).toStartWith("needs.router.outputs.passed == 'false'");
  }

  const step = jobs.router.steps.find((candidate) => candidate.id === 'verdict');
  expect(step.env.REPEATS).toBe("${{ endsWith(github.event.action, 'labeled') && !endsWith(github.event.label.name, '-override') }}");
  const dir = mkdtempSync(join(tmpdir(), 'ai-merge-gate-'));
  writeFileSync(join(dir, 'gh'), '#!/bin/bash\nprintf %s "$CHECK_RUNS" | jq -r "${@: -1}"\n', { mode: 0o755 });
  const run = (hour, conclusion, name = 'gate / AI Merge Gate', slug = 'github-actions') =>
    ({ name, conclusion, completed_at: `2026-01-01T${hour}:00:00Z`, app: { slug } });
  for (const [repeats, runs, passed] of [
    ['true', [run('11', 'success'), run('10', 'failure')], 'true'],
    ['true', [run('10', 'success'), run('11', 'failure')], 'false'],
    ['true', [run('10', 'cancelled'), run('11', null)], 'false'],
    ['true', [run('10', 'success', 'gate / Merge Gate'), run('11', 'success', 'gate / AI Merge Gate', 'other-app')], 'false'],
    ['false', [run('10', 'success')], 'false'],
  ]) {
    const output = join(dir, 'output');
    writeFileSync(output, '');
    const result = spawnSync('/bin/bash', ['-c', step.run], {
      encoding: 'utf8',
      env: {
        PATH: `${dir}:${process.env.PATH}`, REPEATS: repeats, CHECK_RUNS: JSON.stringify({ check_runs: runs }),
        GITHUB_REPOSITORY: 'owner/repo', HEAD_SHA: 'abc', GITHUB_OUTPUT: output,
      },
    });
    expect(result.status, result.stderr).toBe(0);
    expect(readFileSync(output, 'utf8')).toBe(`passed=${passed}\n`);
  }
  rmSync(dir, { recursive: true });
});

test('the public workflow starts the gate for the required pull request events and passes named secrets', () => {
  expect(frontdoor.on.pull_request.types).toEqual(fixture.pull_request_types);
  expect(frontdoor.jobs.gate.with.runner_label).toContain("&& 'review' || 'ubuntu-latest'");
  expect(Object.keys(frontdoor.jobs.gate.secrets).sort()).toEqual([...fixture.router_secrets, 'GITLEAKS_LICENSE_KEY', 'NTFY_BASE_URL'].sort());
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
    expect(oidc.jobs[job]['runs-on']).toBe(poolWhenPrivate('ubuntu-26.04'));
  }
  for (const job of ['leak', 'security', 'semantic', 'code']) {
    expect(oidc.jobs[job].with.runner_label).toBe(guardedRunner);
  }

  const source = readFileSync(join('.github', 'workflows', '_ai-merge-gate-oidc.yml'), 'utf8');
  expect(source).toMatch(/_ai-merge-gate-oidc\.yml@[0-9a-f]{40} # v2\.\d+\.\d+\n/);
});

test('the standard gate control jobs use hosted Ubuntu 24.04 in a public repository', () => {
  for (const job of ['gitleaks', 'router', 'gate']) {
    expect(gate.jobs[job]['runs-on']).toBe(poolWhenPrivate('ubuntu-24.04'));
  }
});

test('the three policy reviews use dogfood rubrics, models, and blocking mode', () => {
  for (const { job, rubric, model } of fixture.review_jobs) {
    const review = gate.jobs[job];
    expect(review.uses).toBe('./.github/workflows/policy-gate.yml');
    expect(review.with).toMatchObject({ rubric, model, blocking: true });
    for (const name of [...fixture.router_secrets, 'NTFY_BASE_URL']) {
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

test('the leak and security reviews set their own completion ceiling', () => {
  expect(gate.jobs.leak.with.max_tokens).toBe(4000);
  expect(gate.jobs.leak.with).toMatchObject({ model: 'standard', max_diff_kb: 150 });
  expect(gate.jobs.security.with.max_tokens).toBe(12000);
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

test('the final check always runs and passes only when every required review passed', () => {
  const final = gate.jobs.gate;
  expect(final.needs).toEqual(fixture.required_jobs);
  expect(final.if).toBe("always() && needs.router.result != 'skipped'");
  // A skipped job counts as a passed required check, so it must not carry the required name.
  expect(final.name).toBe("${{ needs.router.result == 'skipped' && 'No review for this event' || 'AI Merge Gate' }}");
  const script = final.steps[0].run;

  for (const scenario of fixture.gate_scenarios) {
    const [gitleaks, leak, security, semantic, size] = scenario.results;
    const result = spawnSync('/bin/bash', ['-c', script], {
      encoding: 'utf8',
      env: {
        PASSED: String(scenario.passed ?? false),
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

test('the size gate labels by counted lines, replaces the old size label and fails only above the limit', () => {
  const step = workflow('pr-size-gate.yml').jobs['pr-size'].steps[0];
  const dir = mkdtempSync(join(tmpdir(), 'pr-size-'));
  // Answers a read from FILES or LABELS through jq, and logs every write.
  writeFileSync(join(dir, 'gh'), `#!/bin/bash
case "$*" in
  *DELETE*|*labels\\[\\]*|*comments*) echo "$*" >> "$WRITES" ;;
  *files*) jq -r "\${@: -1}" <<< "$FILES" ;;
  *) jq -r "\${@: -1}" <<< "$LABELS" ;;
esac
`, { mode: 0o755 });
  const file = (filename, changes, status = 'modified') => ({ filename, changes, status });
  const ignored = ['bun.lock', 'a/package-lock.json', 'CHANGELOG.md', '.claude/skills/x/SKILL.md', 'a/dist/b.js', 'vendor/c.go']
    .map((name) => file(name, 5000));
  for (const [files, size, status] of [
    [[...ignored, file('gone.js', 5000, 'removed'), file('a.js', 9)], 'size/xs', 0],
    [[file('a.js', 10)], 'size/s', 0],
    [[file('a.js', 499)], 'size/m', 0],
    [[file('a.js', 500), file('distance/b.js', 499)], 'size/l', 0],
    [[file('a.js', 1000)], 'size/xl', 1],
  ]) {
    const writes = join(dir, 'writes');
    writeFileSync(writes, '');
    const result = spawnSync('/bin/bash', ['-c', step.run], {
      encoding: 'utf8',
      env: {
        PATH: `${dir}:${process.env.PATH}`, PR: 'pr', ISSUE: 'issue', IGNORE: step.env.IGNORE, MESSAGE: 'split it',
        WRITES: writes, FILES: JSON.stringify(files), LABELS: JSON.stringify([{ name: 'bug' }, { name: 'size/m' }]),
      },
    });
    expect(result.status, result.stderr).toBe(status);
    const log = readFileSync(writes, 'utf8');
    expect(log).toContain(`labels[]=${size} `);
    expect(log.includes('DELETE issue/labels/size%2Fm')).toBe(size !== 'size/m');
    expect(log.includes('body=split it')).toBe(status === 1);
    expect(log).not.toContain('bug');
  }
  rmSync(dir, { recursive: true });
});

test('the size gate skips same-repository promotions from develop or promote/<version> into main', () => {
  const condition = workflow('pr-size-gate.yml').jobs['pr-size'].if;
  expect(condition).toContain("startsWith(github.event.pull_request.head.ref, 'promote/')");
  expect(condition).toContain("github.event.pull_request.head.ref == 'develop'");
  expect(condition).toContain('github.event.pull_request.head.repo.full_name == github.repository');
  expect(condition).toContain("github.event.pull_request.base.ref == 'main'");
});
