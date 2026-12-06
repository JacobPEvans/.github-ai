const { expect, test, mock } = require('bun:test');
const { execFileSync, spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { publishFromCommand } = require('../.github/actions/run-ai-agent/openhands/publish.js');

const publishPath = resolve(__dirname, '../.github/actions/run-ai-agent/openhands/publish.js');
const env = { GH_TOKEN: 'test-token', GITHUB_REPOSITORY: 'test-owner/test-repo', HEAD_BRANCH: 'feat/test' };

function git(cwd, args) {
  return execFileSync('git', args, {
    cwd,
    env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' },
  });
}

test('publishes a single-parent commit from the message argument', async () => {
  const github = { graphql: mock(), rest: {} };
  const commitToBranch = mock(async () => ({ committed: true, commit: { oid: 'single-parent-sha' } }));
  const mergeToBranch = mock(async () => ({ merged: true, commit: { sha: 'unexpected' } }));
  const syncLocalBranch = mock();

  const sha = await publishFromCommand(['fix: repair checks'], env, {
    github, commitToBranch, mergeToBranch, syncLocalBranch,
  });

  expect(sha).toBe('single-parent-sha');
  expect(commitToBranch).toHaveBeenCalledWith({
    github,
    context: { repo: { owner: 'test-owner', repo: 'test-repo' } },
    core: expect.any(Object),
    branch: 'feat/test',
    message: 'fix: repair checks',
    extraExcludes: ['.ai-llm-prompts'],
  });
  expect(mergeToBranch).not.toHaveBeenCalled();
  expect(syncLocalBranch).toHaveBeenCalledWith('feat/test', 'single-parent-sha');
});

test('publishes a two-parent merge when --merge precedes the message', async () => {
  const github = { graphql: mock(), rest: {} };
  const commitToBranch = mock(async () => ({ committed: true, commit: { oid: 'unexpected' } }));
  const mergeToBranch = mock(async () => ({ merged: true, commit: { sha: 'merge-sha' } }));
  const syncLocalBranch = mock();

  const sha = await publishFromCommand(['--merge', 'fix: resolve conflict'], env, {
    github,
    commitToBranch,
    mergeToBranch,
    git: mock((args) => args.at(-1) === 'HEAD' ? 'first-parent-sha\n' : 'second-parent-sha\n'),
    syncLocalBranch,
  });

  expect(sha).toBe('merge-sha');
  expect(mergeToBranch).toHaveBeenCalledWith({
    github,
    context: { repo: { owner: 'test-owner', repo: 'test-repo' } },
    core: expect.any(Object),
    branch: 'feat/test',
    message: 'fix: resolve conflict',
    extraExcludes: ['.ai-llm-prompts'],
    headOid: 'first-parent-sha',
    secondParentOid: 'second-parent-sha',
  });
  expect(commitToBranch).not.toHaveBeenCalled();
  expect(syncLocalBranch).toHaveBeenCalledWith('feat/test', 'merge-sha');
});

test('exits non-zero when the working tree has nothing staged to publish', () => {
  const repo = mkdtempSync(join(tmpdir(), 'openhands-publish-cli-'));
  try {
    git(repo, ['init', '-q', '-b', 'feat/test']);
    git(repo, ['config', 'user.email', 't@example.com']);
    git(repo, ['config', 'user.name', 'tester']);
    require('node:fs').writeFileSync(join(repo, 'initial.txt'), 'initial\n');
    git(repo, ['add', '-A']);
    git(repo, ['commit', '-qm', 'initial']);

    const result = spawnSync(process.execPath, [publishPath, 'fix: no changes'], {
      cwd: repo,
      encoding: 'utf8',
      env: { ...process.env, ...env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' },
    });

    expect(result.status).toBe(1);
    expect(result.stderr.trim()).toBe('nothing staged; no commit was published');
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
