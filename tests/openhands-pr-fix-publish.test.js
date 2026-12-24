const { afterEach, beforeEach, expect, test } = require('bun:test');
const { execFileSync, spawnSync } = require('node:child_process');
const { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');

const script = resolve(__dirname, '../.github/scripts/openhands-pr-fix/publish.sh');

// Stands in for the two API calls: it writes the commit and moves the branch in the bare repository.
const gh = `#!/usr/bin/env bash
set -euo pipefail
export GIT_DIR="$REMOTE" GIT_COMMITTER_NAME=GitHub GIT_COMMITTER_EMAIL=noreply@github.com
args=() ; path="" ; message="" ; tree="" ; sha=""
while (($#)); do
  case "$1" in
    repos/*) path="$1" ;;
    message=*) message="\${1#message=}" ;;
    tree=*) tree="\${1#tree=}" ;;
    "parents[]="*) args+=(-p "\${1#parents\\[\\]=}") ;;
    sha=*) sha="\${1#sha=}" ;;
  esac
  shift
done
case "$path" in
  */git/commits) git commit-tree "$tree" "\${args[@]}" -m "$message" ;;
  */git/refs/heads/*) git update-ref "refs/heads/\${path##*/heads/}" "$sha" ;;
esac
`;

let dir;
let env;
const git = (cwd, ...args) => execFileSync('git', args, { cwd, env }).toString().trim();
const commit = (cwd, file, text, message) => {
  writeFileSync(join(cwd, file), text);
  git(cwd, 'add', '-A');
  git(cwd, 'commit', '-qm', message);
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'publish-'));
  mkdirSync(join(dir, 'bin'));
  writeFileSync(join(dir, 'bin/gh'), gh);
  chmodSync(join(dir, 'bin/gh'), 0o755);
  env = {
    ...process.env,
    PATH: `${join(dir, 'bin')}:${process.env.PATH}`,
    REMOTE: join(dir, 'remote.git'),
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'agent',
    GIT_AUTHOR_EMAIL: 'agent@example.com',
    GIT_COMMITTER_NAME: 'agent',
    GIT_COMMITTER_EMAIL: 'agent@example.com',
  };
  git(dir, 'init', '-q', '--bare', '-b', 'main', 'remote.git');
  git(dir, 'clone', '-q', 'remote.git', 'work');
  const work = join(dir, 'work');
  commit(work, 'a.txt', 'one\n', 'init');
  git(work, 'push', '-q', 'origin', 'HEAD:main');
  git(work, 'checkout', '-qb', 'fix/x');
  commit(work, 'b.txt', 'one\n', 'feat: b');
  git(work, 'push', '-q', 'origin', 'fix/x');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const publish = () => spawnSync('bash', [script, 'fix/x'], { cwd: join(dir, 'work'), env, encoding: 'utf8' });

test('a base merge and a fix arrive with their parents, messages and files, and no other ref stays', () => {
  const work = join(dir, 'work');
  const before = git(env.REMOTE, 'rev-parse', 'fix/x');
  git(work, 'checkout', '-q', 'main');
  commit(work, 'a.txt', 'two\n', 'fix: a');
  git(work, 'push', '-q', 'origin', 'main');
  git(work, 'checkout', '-q', 'fix/x');
  git(work, 'merge', '-q', '-m', 'merge main', 'origin/main');
  commit(work, 'b.txt', 'two\n', 'fix: b\n\nWith a body.');
  const tree = git(work, 'rev-parse', 'HEAD^{tree}');

  const run = publish();

  expect(run.stderr).toBe('');
  expect(run.status).toBe(0);
  expect(git(env.REMOTE, 'rev-parse', 'fix/x^{tree}')).toBe(tree);
  expect(git(env.REMOTE, 'log', '-1', '--format=%B', 'fix/x')).toBe('fix: b\n\nWith a body.');
  expect(git(env.REMOTE, 'rev-parse', 'fix/x~1^1', 'fix/x~1^2')).toBe(`${before}\n${git(env.REMOTE, 'rev-parse', 'main')}`);
  expect(git(env.REMOTE, 'log', '--format=%cn', `${before}..fix/x`, '--not', 'main')).toBe('GitHub\nGitHub');
  expect(git(env.REMOTE, 'for-each-ref', '--format=%(refname)')).toBe('refs/heads/fix/x\nrefs/heads/main');
  expect(git(work, 'status', '--porcelain')).toBe('');
  expect(git(work, 'rev-parse', 'HEAD')).toBe(git(env.REMOTE, 'rev-parse', 'fix/x'));
});

test('a branch that moved on GitHub is left alone', () => {
  const work = join(dir, 'work');
  git(dir, 'clone', '-q', '-b', 'fix/x', 'remote.git', 'other');
  commit(join(dir, 'other'), 'c.txt', 'one\n', 'feat: c');
  git(join(dir, 'other'), 'push', '-q', 'origin', 'fix/x');
  commit(work, 'b.txt', 'two\n', 'fix: b');

  const run = publish();

  expect(run.status).toBe(1);
  expect(run.stderr).toContain('git merge origin/fix/x');
  expect(git(env.REMOTE, 'log', '-1', '--format=%s', 'fix/x')).toBe('feat: c');
});

test('without a new commit it reports that nothing was published', () => {
  const run = publish();

  expect(run.status).toBe(1);
  expect(run.stderr).toContain('Nothing to publish');
});

test('the run facts name the publish command with the branch as one shell word', () => {
  const scripts = join(dir, '.ai-workflows/.github/scripts');
  mkdirSync(scripts, { recursive: true });
  writeFileSync(join(scripts, 'render-prompt.sh'), 'printf "%s" "$PR_FACTS"');
  writeFileSync(join(dir, 'bin/gh'), "#!/usr/bin/env bash\nprintf 'main\\tfix/$(id)\\thttps://example.com/1'\n");
  const render = resolve(__dirname, '../.github/scripts/openhands-pr-fix/render-pr-prompt.sh');
  const facts = execFileSync('bash', [render], {
    cwd: dir,
    env: { ...env, GITHUB_WORKSPACE: dir, PR_NUMBER: '1', REPOSITORY: 'o/r', TIME_LIMIT: '25', RUN_URL: 'u' },
  }).toString();
  expect(facts).toContain('Publish command: bash .ai-workflows/.github/scripts/openhands-pr-fix/publish.sh fix/\\$\\(id\\)');
});
