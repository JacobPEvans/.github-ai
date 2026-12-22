const { expect, test } = require('bun:test');
const { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

// The rubric input selects one review from policy-gate.yml. Each non-policy
// rubric needs a prompt file whose checks are the ones its review names, and
// one dogfood caller that selects it with the router alias the rubric runs on.
const workflow = (name) => Bun.YAML.parse(readFileSync(join('.github', 'workflows', name), 'utf8'));
const prompt = (name) => Bun.YAML.parse(readFileSync(join('.ai-llm-prompts', 'automation', `ai-workflows-${name}-review.prompt.yml`), 'utf8'));
const policyGate = workflow('policy-gate.yml');
const reviewAction = Bun.YAML.parse(readFileSync(join('.github', 'actions', 'policy-gate-review', 'action.yml'), 'utf8'));
const publishAction = Bun.YAML.parse(readFileSync(join('.github', 'actions', 'policy-gate-publish', 'action.yml'), 'utf8'));
const reviewSteps = reviewAction.runs.steps;
const publishSteps = publishAction.runs.steps;

const rubrics = {
  security: {
    prompt: 'security-review',
    model: 'critical',
    checks: ['auth', 'injection', 'permission_widening', 'unsafe_trigger', 'secret_handling'],
  },
  leak: {
    prompt: 'leak-review',
    model: 'standard',
    checks: ['credential', 'private_host_or_ip', 'internal_topology', 'incident_detail'],
  },
  semantic: {
    prompt: 'semantic-review',
    model: 'standard',
    checks: ['claim_mismatch', 'omitted_behavior'],
  },
  code: {
    prompt: 'code-review',
    model: 'standard',
    checks: ['correctness', 'regression', 'missing_test', 'native_first'],
  },
};

test('policy-gate.yml takes a rubric input that defaults to policy', () => {
  const input = workflow('policy-gate.yml').on.workflow_call.inputs.rubric;
  expect(input.type).toBe('string');
  expect(input.default).toBe('policy');
});

test('policy-gate.yml validates the rubric against every rubric it supports', () => {
  const text = readFileSync(join('.github', 'workflows', 'policy-gate.yml'), 'utf8');
  expect(text).toContain('printf \'%s\\n\' policy security leak semantic code |');
});

test('policy-gate.yml passes the selected rubric to the shared verdict action', () => {
  const verdict = reviewSteps.find(({ id }) => id === 'verdict');
  expect(verdict.uses).toBe('./.ai-workflows/.github/actions/rubric-verdict');
  expect(verdict.with.rubric).toBe('${{ inputs.rubric }}');
  const action = Bun.YAML.parse(readFileSync(join('.github', 'actions', 'rubric-verdict', 'action.yml'), 'utf8'));
  const collect = action.runs.steps.find(({ name }) => name === 'Collect the diff and file sizes');
  expect(collect.env.RUBRIC).toBe('${{ inputs.rubric }}');
});

function enforcementMode(rubric, today, blocking = true) {
  const step = publishSteps.find(({ id }) => id === 'enforcement');
  const dir = mkdtempSync(join(tmpdir(), 'policy-gate-enforcement-'));
  try {
    const bin = join(dir, 'bin');
    mkdirSync(bin);
    const date = join(bin, 'date');
    writeFileSync(date, '#!/bin/sh\nprintf \'%s\\n\' "$FAKE_TODAY"\n');
    chmodSync(date, 0o755);
    const output = join(dir, 'step-output');
    const result = Bun.spawnSync(['/bin/bash', '-c', step.run], {
      cwd: dir,
      env: {
        ...process.env,
        RUBRIC: rubric,
        BLOCKING: String(blocking),
        LEAK_ADVISORY_END_DATE: policyGate.env.LEAK_ADVISORY_END_DATE,
        FAKE_TODAY: today,
        GITHUB_OUTPUT: output,
        PATH: `${bin}:${process.env.PATH}`,
      },
    });

    expect(result.exitCode, result.stderr.toString()).toBe(0);
    return readFileSync(output, 'utf8').trim().split('=')[1];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function conclusionFor(reviewName, blocking) {
  const step = publishSteps.find(({ name }) => name === 'Post the verdict check run');
  const dir = mkdtempSync(join(tmpdir(), 'policy-gate-conclusion-'));
  try {
    const helperDir = join(dir, '.ai-workflows', '.github', 'scripts', 'shared');
    mkdirSync(helperDir, { recursive: true });
    const helper = join(helperDir, 'check-run.sh');
    const conclusion = join(dir, 'conclusion');
    writeFileSync(helper, '#!/bin/sh\nprintf \'%s\\n\' "$3" > "$CHECK_CONCLUSION_FILE"\n');
    chmodSync(helper, 0o755);
    writeFileSync(join(dir, 'policy-gate.exit'), '1\n');
    const result = Bun.spawnSync(['/bin/bash', '-c', step.run], {
      cwd: dir,
      env: {
        ...process.env,
        REVIEW_NAME: reviewName,
        BLOCKING: String(blocking),
        CHECK_HEAD_SHA: 'a'.repeat(40),
        CHECK_CONCLUSION_FILE: conclusion,
        GITHUB_WORKSPACE: dir,
      },
    });

    expect(result.exitCode, result.stderr.toString()).toBe(0);
    return readFileSync(conclusion, 'utf8').trim();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('the leak deadline is one UTC value shared by enforcement and the report', () => {
  expect(policyGate.env.LEAK_ADVISORY_END_DATE).toBe('2026-11-23');

  const enforcement = publishSteps.find(({ id }) => id === 'enforcement');
  const render = publishSteps.find(({ name }) => name === 'Render the verdict');
  const check = publishSteps.find(({ name }) => name === 'Post the verdict check run');
  const enforce = publishSteps.find(({ name }) => name === 'Enforce the verdict');
  const renderer = readFileSync(join('.github', 'scripts', 'policy-gate', 'render.sh'), 'utf8');

  expect(enforcement.run).toContain('$LEAK_ADVISORY_END_DATE');
  expect(render.env.RUBRIC).toBe('${{ inputs.rubric }}');
  expect(renderer).toContain('${LEAK_ADVISORY_END_DATE:?');
  expect(check.env.BLOCKING).toBe('${{ steps.enforcement.outputs.blocking }}');
  expect(enforce.if).toContain("steps.enforcement.outputs.blocking == 'true'");
});

test('a leak finding is neutral before the deadline and fails on the deadline', () => {
  const before = enforcementMode('leak', '2026-11-22');
  const after = enforcementMode('leak', '2026-11-23');

  expect(before).toBe('false');
  expect(conclusionFor('leak-review', before)).toBe('neutral');
  expect(after).toBe('true');
  expect(conclusionFor('leak-review', after)).toBe('failure');
});

test.each(['security', 'semantic'])('%s findings still fail when blocking', (rubric) => {
  const blocking = enforcementMode(rubric, '2026-11-22');
  expect(blocking).toBe('true');
  expect(conclusionFor(`${rubric}-review`, blocking)).toBe('failure');
});

test('the leak report states the same UTC date used by enforcement', () => {
  const dir = mkdtempSync(join(tmpdir(), 'policy-gate-leak-report-'));
  try {
    const response = join(dir, 'response.json');
    writeFileSync(response, JSON.stringify({
      summary: 'One finding.',
      findings: [{ check: 'private_host_or_ip', result: 'fail', file: 'config.yml', line: 1, detail: 'Finding.' }],
    }));
    const result = Bun.spawnSync(['bash', join(process.cwd(), '.github', 'scripts', 'policy-gate', 'render.sh')], {
      cwd: dir,
      env: {
        ...process.env,
        RESPONSE_FILE: response,
        MODEL: 'light',
        RUBRIC: 'leak',
        REVIEW_TITLE: 'Leak review',
        LEAK_ADVISORY_END_DATE: policyGate.env.LEAK_ADVISORY_END_DATE,
      },
    });

    expect(result.exitCode, result.stderr.toString()).toBe(0);
    const report = readFileSync(join(dir, 'policy-gate.md'), 'utf8');
    expect(report).toContain(`advisory before \`${policyGate.env.LEAK_ADVISORY_END_DATE}\` UTC`);
    expect(report).toContain('fail on and after that date');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('leak: secret references alone pass credential while actual values still fail', () => {
  const content = prompt('leak').messages.find(({ role }) => role === 'system').content;
  expect(content).toContain('Each GitHub Actions secret expression arrives already rewritten as <secret-reference:NAME>.');
  expect(content).toContain('the reference alone passes credential, including on a line such as API_KEY: <secret-reference:API_KEY>.');
  expect(content).toContain('An actual credential value in an added line still fails, including alongside such a reference.');
});

test('security: required first-party caller permissions pass while broader grants still fail', () => {
  const content = prompt('security').messages.find(({ role }) => role === 'system').content;
  expect(content).toContain('A caller job granting only the permissions required by a called first-party reusable workflow passes permission_widening (for example, pull-requests: write for a workflow that comments on and merges pull requests).');
  expect(content).toContain("Permissions beyond that workflow's needs, write-all, or a new write scope on an unrelated job still fail.");
});

test('semantic: promotion aggregates pass omissions while non-promotions and mismatches remain checked', () => {
  const content = prompt('semantic').messages.find(({ role }) => role === 'system').content;
  expect(content).toContain('For a promotion PR (head promote/<version>, base main; for example, chore(release): promote 1.2.3 to main), omitted_behavior passes for aggregated changes from already-reviewed merged PRs without requiring an itemized list.');
  expect(content).toContain('A non-promotion PR that omits a changed behavior still fails omitted_behavior, and claim_mismatch still applies to every PR.');
});

for (const [rubric, spec] of Object.entries(rubrics)) {
  test(`${rubric}: its prompt file has the expected checks`, () => {
    const promptPath = join('.ai-llm-prompts', 'automation', `ai-workflows-${spec.prompt}.prompt.yml`);
    expect(existsSync(promptPath)).toBe(true);
    const config = Bun.YAML.parse(readFileSync(promptPath, 'utf8'));
    const schema = JSON.parse(config.jsonSchema);
    expect(schema.schema.properties.findings.items.properties.check.enum).toEqual(spec.checks);
  });

  test(`${rubric}: a dogfood caller selects the rubric and its router alias`, () => {
    const caller = workflow(`dogfood-${rubric}-review.yml`);
    const job = Object.values(caller.jobs)[0];
    expect(job.uses).toBe('./.github/workflows/policy-gate.yml');
    expect(job.with).toMatchObject({ rubric, model: spec.model });
  });
}

test('semantic: a superseding pull request gets the superseded diff after its own, other pull requests do not', () => {
  const action = Bun.YAML.parse(readFileSync(join('.github', 'actions', 'rubric-verdict', 'action.yml'), 'utf8'));
  const step = action.runs.steps.find(({ name }) => name === "Add the superseded pull request's diff after the diff");
  expect(step.if).toBe("inputs.rubric == 'semantic'");
  const steps = action.runs.steps.map(({ name }) => name);
  const text = action.runs.steps.find(({ name }) => name === 'Add the pull request title and body after the diff');
  expect(text.if).toBe("inputs.rubric == 'semantic'");
  expect(steps.indexOf(text.name)).toBeGreaterThan(steps.indexOf(step.name));
  expect(steps.indexOf(text.name)).toBeLessThan(steps.indexOf('Request the rubric verdict'));

  const run = (body, extraEnv = {}) => {
    const dir = mkdtempSync(join(tmpdir(), 'superseded-'));
    try {
      const bin = join(dir, 'bin');
      mkdirSync(bin);
      // The stub writes the requested URL as the diff, so the test sees which pull request was read.
      writeFileSync(join(bin, 'curl'), '#!/bin/sh\nurl=\nout=\nwhile [ $# -gt 0 ]; do case "$1" in -o) out=$2; shift ;; http*) url=$1 ;; esac; shift; done\nprintf "diff for %s\\n" "$url" > "$out"\n[ -n "$SUPERSEDED_BYTES" ] && head -c "$SUPERSEDED_BYTES" /dev/zero | tr "\\\\0" x >> "$out"\nexit 0\n');
      chmodSync(join(bin, 'curl'), 0o755);
      writeFileSync(join(dir, 'diff.txt'), 'NEW DIFF\n');
      const result = Bun.spawnSync(['/bin/bash', '-c', step.run], {
        cwd: dir,
        env: { PATH: `${bin}:${process.env.PATH}`, PR_BODY: body, GH_TOKEN: 't', API_URL: 'https://api.example.test', REPOSITORY: 'o/r', ...extraEnv },
      });
      expect(result.exitCode, result.stderr.toString()).toBe(0);
      return readFileSync(join(dir, 'diff.txt'), 'utf8');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  const superseding = run('Adds a thing.\n\nSupersedes #42');
  expect(superseding).toContain('SUPERSEDED PULL REQUEST DIFF (#42');
  expect(superseding).toContain('diff for https://api.example.test/repos/o/r/pulls/42');
  expect(superseding).toStartWith('NEW DIFF\n');
  expect(superseding).not.toContain('truncated');
  expect(run('Adds a thing. See also Supersedes #42 in the notes.')).toBe('NEW DIFF\n');
  expect(run('Adds a thing.')).toBe('NEW DIFF\n');
  const large = run('Supersedes #42', { SUPERSEDED_BYTES: '40000' });
  expect(large).toMatch(/\[superseded diff truncated at 32 KiB of \d+ bytes\]\n----- end of superseded pull request diff -----/);

  const dir = mkdtempSync(join(tmpdir(), 'pr-text-'));
  try {
    writeFileSync(join(dir, 'diff.txt'), 'NEW DIFF\n');
    const env = { PATH: process.env.PATH, PR_TITLE: 'fix: a $(title)', PR_BODY: 'b'.repeat(9000) };
    expect(Bun.spawnSync(['/bin/bash', '-c', text.run], { cwd: dir, env }).exitCode).toBe(0);
    const input = readFileSync(join(dir, 'diff.txt'), 'utf8');
    expect(input).toStartWith('NEW DIFF\n');
    expect(input).toContain('\nPULL REQUEST TITLE: fix: a $(title)\n');
    expect(input.match(/b{100,}/)[0]).toHaveLength(8192);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a rubric request that fails early is sent once more, with the same inputs', () => {
  const action = Bun.YAML.parse(readFileSync(join('.github', 'actions', 'rubric-verdict', 'action.yml'), 'utf8'));
  const step = (id) => action.runs.steps.find((candidate) => candidate.id === id);
  expect(step('again').uses).toBe(step('request').uses);
  expect(step('again').with).toEqual(step('request').with);
  expect(step('again').if).toBe("steps.wait.outputs.again == 'true'");
  expect(step('wait').if).toBe("steps.request.outcome == 'failure'");
  expect(action.outputs.outcome.value).toBe("${{ steps.again.outcome == 'success' && 'success' || steps.request.outcome }}");

  const wait = (ageSeconds) => {
    const dir = mkdtempSync(join(tmpdir(), 'retry-'));
    try {
      const output = join(dir, 'output');
      writeFileSync(output, '');
      writeFileSync(join(dir, 'diff.txt'), 'DIFF');
      const written = Date.now() / 1000 - ageSeconds;
      utimesSync(join(dir, 'diff.txt'), written, written);
      const env = { PATH: process.env.PATH, GITHUB_OUTPUT: output, RETRY_WAIT_SECONDS: '0' };
      expect(Bun.spawnSync(['/bin/bash', '-e', '-c', step('wait').run], { cwd: dir, env }).exitCode).toBe(0);
      return readFileSync(output, 'utf8');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  expect(wait(5)).toBe('again=true\n');
  expect(wait(200)).toBe('');
});

test('each pull request and rubric has its own review concurrency group, never cancelled', () => {
  expect(policyGate.concurrency.group).toBe("${{ inputs.rubric == 'policy' && 'policy-gate' || format('{0}-review', inputs.rubric) }}-${{ github.repository }}-${{ github.event.pull_request.number || github.run_id }}");
  expect(policyGate.concurrency['cancel-in-progress']).toBe(false);
});
