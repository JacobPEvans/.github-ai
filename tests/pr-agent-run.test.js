const { expect, test } = require('bun:test');
const { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, chmodSync } = require('fs');
const { join } = require('path');
const { tmpdir } = require('os');

const script = join(process.cwd(), '.github', 'scripts', 'pr-agent', 'run.sh');
const rubricFile = join(process.cwd(), 'pr-agent', 'rubric.toml');

// run.sh with a stand-in `docker` first on PATH that prints `output` and
// exits 0, which is what PR-Agent 0.45.0 does whether or not it reviewed.
function runWithDockerPrinting(output) {
  const dir = mkdtempSync(join(tmpdir(), 'pr-agent-run-'));
  try {
    const docker = join(dir, 'docker');
    writeFileSync(docker, `#!/usr/bin/env bash\nprintf '%s\\n' ${JSON.stringify(output)}\n`);
    chmodSync(docker, 0o755);
    return Bun.spawnSync(['bash', script], {
      cwd: dir,
      env: {
        ...process.env,
        PATH: `${dir}:${process.env.PATH}`,
        BASE_URL: 'https://router.invalid/v1',
        API_KEY: 'k',
        JOB_TOKEN: 't',
        MODEL: 'medium',
        JOB_TIMEOUT_MINUTES: '5',
        MAX_TOKENS: '32000',
        RUBRIC_FILE: rubricFile,
        PR_URL: 'https://github.com/o/r/pull/1',
        RUN_REVIEW: 'true',
      },
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runWithDockerSequence(outputs) {
  const dir = mkdtempSync(join(tmpdir(), 'pr-agent-run-'));
  const callsFile = join(dir, 'docker-calls');
  const sleepsFile = join(dir, 'sleep-calls');
  try {
    const docker = join(dir, 'docker');
    const sleep = join(dir, 'sleep');
    const cases = outputs.map((output, index) => {
      const lines = output.split('\n').map((line) => JSON.stringify(line)).join(' ');
      return '    ' + (index + 1) + ") printf '%s\\n' " + lines + ' ;;';
    }).join('\n');
    const dockerScript = [
      '#!/usr/bin/env bash',
      'count=0',
      'if [ -f "$DOCKER_CALLS" ]; then count="$(cat "$DOCKER_CALLS")"; fi',
      'count=$((count + 1))',
      "printf '%s\\n' \"$count\" > \"$DOCKER_CALLS\"",
      'case "$count" in',
      cases,
      '    *) ;;',
      'esac',
      '',
    ].join('\n');
    writeFileSync(docker, dockerScript);
    writeFileSync(sleep, '#!/usr/bin/env bash\nprintf "%s\\n" "$*" >> "$SLEEP_CALLS"\n');
    chmodSync(docker, 0o755);
    chmodSync(sleep, 0o755);
    const result = Bun.spawnSync(['bash', script], {
      cwd: dir,
      env: {
        ...process.env,
        PATH: dir + ':' + process.env.PATH,
        BASE_URL: 'https://router.invalid/v1',
        API_KEY: 'k',
        JOB_TOKEN: 't',
        MODEL: 'medium',
        JOB_TIMEOUT_MINUTES: '5',
        MAX_TOKENS: '32000',
        RUBRIC_FILE: rubricFile,
        PR_URL: 'https://github.com/o/r/pull/1',
        RUN_REVIEW: 'true',
        DOCKER_CALLS: callsFile,
        SLEEP_CALLS: sleepsFile,
      },
    });
    return {
      result,
      callCount: Number(readFileSync(callsFile, 'utf8').trim()),
      sleepCalls: existsSync(sleepsFile) ? readFileSync(sleepsFile, 'utf8').trim().split('\n') : [],
      gatewayReason: existsSync(join(dir, 'gateway-reason.txt'))
        ? readFileSync(join(dir, 'gateway-reason.txt'), 'utf8').trim()
        : undefined,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('run.sh fails when PR-Agent logs a failed request', () => {
  const result = runWithDockerPrinting(
    '2026-09-19 20:07:54.285 | ERROR | pr_agent.agent.pr_agent:_handle_request:184 - Failed to process the command.',
  );
  expect(result.exitCode).toBe(1);
  expect(result.stdout.toString()).toContain('::error::pr-agent review failed');
});

test('run.sh retries a connection failure once and continues after success', () => {
  const failedConnection = [
    '2026-09-19 20:07:54.285 | ERROR | pr_agent.agent.pr_agent:_handle_request:184 - Failed to process the command.',
    'connect ECONNRESET 10.0.0.1:4000',
  ].join('\n');
  const run = runWithDockerSequence([
    failedConnection,
    'INFO | pr_agent.tools.pr_reviewer:run:203 - Reviewing PR: done',
  ]);
  expect(run.result.exitCode).toBe(0);
  expect(run.callCount).toBe(2);
  expect(run.sleepCalls).toEqual(['15']);
  expect(run.gatewayReason).toBeUndefined();
});

test('run.sh fails on a timeout-class failure without a retry', () => {
  const failedTimeout = [
    '2026-09-19 20:07:54.285 | ERROR | pr_agent.agent.pr_agent:_handle_request:184 - Failed to process the command.',
    'litellm.Timeout: APITimeoutError - Request timed out. timeout value=90.0',
  ].join('\n');
  const run = runWithDockerSequence([failedTimeout]);
  expect(run.result.exitCode).toBe(1);
  expect(run.callCount).toBe(1);
  expect(run.sleepCalls).toEqual([]);
  expect(run.gatewayReason).toBe('timeout');
});

test('run.sh fails with the reason when a gateway error outlasts both retries', () => {
  const failedGateway = [
    '2026-09-19 20:07:54.285 | ERROR | pr_agent.agent.pr_agent:_handle_request:184 - Failed to process the command.',
    'litellm.BadGatewayError: OpenAIException - Error code: 502',
  ].join('\n');
  const run = runWithDockerSequence([failedGateway, failedGateway, failedGateway]);
  expect(run.result.exitCode).toBe(1);
  expect(run.callCount).toBe(3);
  expect(run.sleepCalls).toEqual(['15', '30']);
  expect(run.gatewayReason).toBe('gateway-error');
});

test('run.sh gives PR-Agent exactly one request per model call', () => {
  // The stand-in docker prints the env file it was handed, so the assertion
  // reads exactly what PR-Agent would.
  const dir = mkdtempSync(join(tmpdir(), 'pr-agent-run-'));
  try {
    const docker = join(dir, 'docker');
    writeFileSync(docker, '#!/usr/bin/env bash\nwhile [ $# -gt 0 ]; do case "$1" in --env-file) cat "$2"; shift 2 ;; --env) printf "docker-env=%s\\n" "$2"; shift 2 ;; *) shift ;; esac; done\nprintf "reviewer=%s\\n" "$PR_REVIEWER__EXTRA_INSTRUCTIONS"\nprintf "suggestions=%s\\n" "$PR_CODE_SUGGESTIONS__EXTRA_INSTRUCTIONS"\n');
    chmodSync(docker, 0o755);
    const result = Bun.spawnSync(['bash', script], {
      cwd: dir,
      env: {
        ...process.env,
        PATH: `${dir}:${process.env.PATH}`,
        BASE_URL: 'https://router.invalid/v1',
        API_KEY: 'k',
        JOB_TOKEN: 't',
        MODEL: 'medium',
        JOB_TIMEOUT_MINUTES: '5',
        MAX_TOKENS: '32000',
        RUBRIC_FILE: rubricFile,
        PR_URL: 'https://github.com/o/r/pull/1',
        RUN_REVIEW: 'true',
      },
    });
    const env = result.stdout.toString();
    expect(env).toContain('CONFIG__AI_TIMEOUT=240\n');
    expect(env).toContain('PR_CODE_SUGGESTIONS__COMMITTABLE_CODE_SUGGESTIONS=true\n');
    expect(env).toContain('CONFIG__RETRY_SAME_MODEL_ON_TIMEOUT=false\n');
    expect(env).toContain('CONFIG__NUM_RETRIES=0\n');
    expect(env).toContain('docker-env=OPENAI__KEY');
    expect(env).toContain('docker-env=OPENAI__API_BASE');
    expect(env).toContain('docker-env=GITHUB__USER_TOKEN');
    expect(env).not.toContain('OPENAI__KEY=k');
    expect(env).not.toContain('OPENAI__API_BASE=https://router.invalid/v1');
    expect(env).not.toContain('GITHUB__USER_TOKEN=t');
    expect(env).toContain('docker-env=PR_REVIEWER__EXTRA_INSTRUCTIONS');
    expect(env).toContain('docker-env=PR_CODE_SUGGESTIONS__EXTRA_INSTRUCTIONS');
    expect(env).toContain('Is every third-party `uses:` pinned to a full commit SHA');
    expect(env).toContain('Suggest simplifications only:');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('run.sh passes when PR-Agent reviewed', () => {
  const result = runWithDockerPrinting('INFO | pr_agent.tools.pr_reviewer:run:203 - Reviewing PR: done');
  expect(result.exitCode).toBe(0);
});

// Verdict mode: a stand-in docker prints `DOCKER_OUT` and copies the env file
// it was handed to `ENV_COPY`; a stand-in curl writes `CURL_BODY` to the -o
// file and prints `CURL_STATUS` as the -w http_code.
function runVerdict({ verdict, checkBody = '{"check_runs":[]}', checkStatus = '200' }) {
  const dir = mkdtempSync(join(tmpdir(), 'pr-agent-run-'));
  const envCopy = join(dir, 'env-copy');
  try {
    writeFileSync(join(dir, 'docker'), '#!/usr/bin/env bash\nwhile [ $# -gt 0 ]; do case "$1" in --env-file) cp "$2" "$ENV_COPY"; shift 2 ;; *) shift ;; esac; done\nprintf "%s\\n" "$DOCKER_OUT"\n');
    writeFileSync(join(dir, 'curl'), '#!/usr/bin/env bash\nout=""\nwhile [ $# -gt 0 ]; do case "$1" in -o) out="$2"; shift 2 ;; -w) shift 2 ;; *) shift ;; esac; done\nprintf "%s" "$CURL_BODY" > "$out"\nprintf "%s" "$CURL_STATUS"\n');
    chmodSync(join(dir, 'docker'), 0o755);
    chmodSync(join(dir, 'curl'), 0o755);
    const result = Bun.spawnSync(['bash', script], {
      cwd: dir,
      env: {
        ...process.env,
        PATH: `${dir}:${process.env.PATH}`,
        BASE_URL: 'https://router.invalid/v1',
        API_KEY: 'k',
        JOB_TOKEN: 't',
        MODEL: 'review-local',
        JOB_TIMEOUT_MINUTES: '5',
        MAX_TOKENS: '32000',
        RUBRIC_FILE: rubricFile,
        PR_URL: 'https://github.com/o/r/pull/1',
        RUN_REVIEW: 'true',
        DOCKER_OUT: 'INFO | pr_agent.tools.pr_reviewer:run:203 - Reviewing PR: done',
        ENV_COPY: envCopy,
        CURL_BODY: checkBody,
        CURL_STATUS: checkStatus,
        ...(verdict ? { VERDICT: 'true', HEAD_SHA: 'a'.repeat(40), REPOSITORY: 'o/r' } : {}),
      },
    });
    return {
      result,
      stdout: result.stdout.toString(),
      envFile: existsSync(envCopy) ? readFileSync(envCopy, 'utf8') : '',
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const checkRunReply = (conclusion) =>
  JSON.stringify({ check_runs: [{ name: 'PR Agent - Review', conclusion, completed_at: '2026-12-07T10:00:00Z' }] });

test('verdict mode enables the three merge settings only when VERDICT is true', () => {
  const verdict = runVerdict({ verdict: true, checkBody: checkRunReply('success') });
  expect(verdict.envFile).toContain('PR_REVIEWER__REQUIRE_MERGE_RECOMMENDATION=true\n');
  expect(verdict.envFile).toContain('PR_REVIEWER__REQUIRE_RISK_ASSESSMENT=true\n');
  expect(verdict.envFile).toContain('PR_REVIEWER__PUBLISH_MERGE_RECOMMENDATION_STATUS=true\n');
  const plain = runVerdict({ verdict: false });
  expect(plain.envFile).not.toContain('MERGE_RECOMMENDATION');
  expect(plain.envFile).not.toContain('RISK_ASSESSMENT');
  expect(plain.envFile).not.toContain('PUBLISH_MERGE_RECOMMENDATION_STATUS');
});

test('verdict failure exits 1 and reports changes required', () => {
  const run = runVerdict({ verdict: true, checkBody: checkRunReply('failure') });
  expect(run.result.exitCode).toBe(1);
  expect(run.stdout).toContain('changes required');
});

test('verdict neutral exits 0', () => {
  const run = runVerdict({ verdict: true, checkBody: checkRunReply('neutral') });
  expect(run.result.exitCode).toBe(0);
});

test('verdict with no check run exits 1 and reports was not published', () => {
  const run = runVerdict({ verdict: true, checkBody: '{"check_runs":[]}' });
  expect(run.result.exitCode).toBe(1);
  expect(run.stdout).toContain('was not published');
});

// run.sh with RESULT_FILE and a stand-in `docker` whose container holds a review with `findings` findings.
function runForFile(findings) {
  const dir = mkdtempSync(join(tmpdir(), 'pr-agent-run-'));
  try {
    const review = JSON.stringify({ review: { key_issues_to_review: Array(findings).fill({}) } });
    writeFileSync(join(dir, 'docker'), `#!/usr/bin/env bash
case "$1" in
  run) printf '%s\\n' "$@" > "$CALLS"; while [ "$1" != --env-file ]; do shift; done; cat "$2" >> "$CALLS" ;;
  cp) case "$2" in *.json) printf '%s' '${review}' > "$3" ;; *) echo faster > "$3" ;; esac ;;
esac
`);
    chmodSync(join(dir, 'docker'), 0o755);
    const result = Bun.spawnSync(['bash', script], {
      cwd: dir,
      env: {
        ...process.env,
        PATH: `${dir}:${process.env.PATH}`,
        BASE_URL: 'https://router.invalid/v1',
        API_KEY: 'k',
        JOB_TOKEN: 't',
        MODEL: 'medium',
        JOB_TIMEOUT_MINUTES: '5',
        MAX_TOKENS: '32000',
        RUBRIC_FILE: join(process.cwd(), 'pr-agent', 'performance.toml'),
        SETTINGS_FILE: join(process.cwd(), 'pr-agent', 'performance.env'),
        RESULT_FILE: join(dir, 'result.md'),
        PR_URL: 'https://github.com/o/r/pull/1',
        RUN_REVIEW: 'true',
        CALLS: join(dir, 'calls'),
      },
    });
    return { result, posted: existsSync(join(dir, 'result.md')), calls: readFileSync(join(dir, 'calls'), 'utf8') };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('the performance review publishes nothing itself and leaves a file only for a finding', () => {
  const found = runForFile(1);
  expect(found.result.exitCode).toBe(0);
  expect(found.calls).toContain('--json-output');
  expect(found.calls).toContain('CONFIG__PUBLISH_OUTPUT=false\n');
  expect(found.posted).toBe(true);
  const silent = runForFile(0);
  expect(silent.result.exitCode).toBe(0);
  expect(silent.posted).toBe(false);
});
