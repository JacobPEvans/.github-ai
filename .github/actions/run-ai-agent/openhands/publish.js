// Verified Commit & PR helper — the ONE way every write-workflow lands changes.
//
// Why this exists: claude-code-action's native commit path (`use_commit_signing`)
// only targets a branch when the TRIGGER event carries PR context
// (pull_request / issue_comment). Our write-workflows fire on workflow_run,
// issues, schedule, and workflow_dispatch — none of which give it a branch — and
// dryvist's org-wide `required_signatures` ruleset rejects unsigned pushes. So
// Claude only EDITS files (use_commit_signing: false), and these helpers commit
// the working-tree diff through the GitHub `createCommitOnBranch` GraphQL mutation
// using the JacobPEvans-claude App token. Those commits are GitHub-VERIFIED
// (satisfy required_signatures), attributed to the bot, and re-trigger CI.
//
// Three shapes:
//   commitToBranch — commit the diff onto an EXISTING branch (e.g. cc-ci-fix).
//   mergeToBranch  — land the diff on an existing branch as a merge commit of that
//                    branch and the checked-out base tip (cc-conflict-fix).
//   openPr         — create a NEW branch, commit the diff, open a PR (resolver,
//                    code-simplifier, next-steps, post-merge-*).
const { execFileSync } = require('child_process');

// execFileSync's default thrown Error carries git's real diagnostics on `.stderr`
// but hides them from `.message` — so a failed commit surfaced only
// "Command failed: git add ..." with no cause. Re-throw with stderr + exit code
// folded into the message so CI logs show WHY git failed (e.g. index.lock,
// embedded-repo refusal, pathspec error) instead of an opaque command string.
const git = (args, encoding = 'utf8', extraEnv = {}) => {
  try {
    return execFileSync('git', args, { encoding, env: { ...process.env, ...extraEnv } });
  } catch (e) {
    // Defensive optional-chaining: execFileSync always throws an Error here, but
    // guard anyway so a non-Error throw can't mask the failure with a TypeError.
    const stderr = (e?.stderr || '').toString().trim();
    const stdout = (e?.stdout || '').toString().trim();
    const detail = stderr || stdout || e?.message || String(e);
    throw new Error(`git ${args.join(' ')} failed (exit ${e?.status ?? '?'}): ${detail}`);
  }
};

// Stage all working-tree changes except the ai-workflows checkout (and any extra
// excludes, e.g. a Claude-authored PR-body file) and return GraphQL fileChanges,
// or null when there is nothing to commit.
// ponytail: --name-status quotes paths with spaces; tab-split assumes plain paths.
function stageChanges(extraExcludes = []) {
  const excludes = ['.ai-workflows', ...extraExcludes];
  // Stage everything, then unstage the tool checkouts. Do NOT use
  // `git add -A -- :(exclude).ai-workflows`: when a consumer repo .gitignores
  // the .ai-workflows checkout, git flags the explicitly-named ignored path and
  // exits 1 ("The following paths are ignored") instead of skipping it — this
  // broke every cc-ci-fix commit on such repos. `git add -A` skips ignored paths
  // silently; the reset drops the checkouts whether they were staged (embedded
  // -repo gitlink when not ignored) or not (nothing staged when ignored).
  git(['add', '-A']);
  git(['reset', '-q', '--', ...excludes]);
  const status = git(['diff', '--cached', '--name-status']).trim();
  if (!status) return null;

  const additions = [];
  const deletions = [];
  const stage = (p) => {
    const entries = git(['--literal-pathspecs', 'ls-files', '--stage', '--', p])
      .trim()
      .split('\n')
      .filter(Boolean);
    if (entries.length !== 1) throw new Error(`Cannot publish ambiguous staged path ${JSON.stringify(p)}`);
    const [metadata] = entries[0].split('\t');
    const [mode, oid, stageNumber] = metadata.split(' ');
    if (stageNumber !== '0' || !['100644', '100755'].includes(mode)) {
      throw new Error(`Cannot publish non-regular staged file ${JSON.stringify(p)} (mode ${mode || 'unknown'})`);
    }
    // GraphQL fileChanges publishes regular blobs; preserve the exact staged bytes.
    additions.push({ path: p, contents: git(['cat-file', 'blob', oid], null).toString('base64') });
  };
  for (const line of status.split('\n')) {
    const parts = line.split('\t');
    const code = parts[0][0];
    if (code === 'D') deletions.push({ path: parts[1] });
    else if (code === 'R' || code === 'C') { if (code === 'R') deletions.push({ path: parts[1] }); stage(parts[2]); }
    else stage(parts[1]); // A or M
  }
  return { additions, deletions };
}

async function createCommitOnBranch(github, repoWithOwner, branch, headline, expectedHeadOid, fileChanges) {
  const res = await github.graphql(
    `mutation ($input: CreateCommitOnBranchInput!) {
       createCommitOnBranch(input: $input) { commit { oid url } }
     }`,
    { input: { branch: { repositoryNameWithOwner: repoWithOwner, branchName: branch }, message: { headline }, expectedHeadOid, fileChanges } },
  );
  return res.createCommitOnBranch.commit;
}

// Shape 1: commit the working-tree diff onto an existing branch.
async function commitToBranch({ github, context, core, branch, message, extraExcludes }) {
  if (!branch) { core.setFailed('commitToBranch: branch is required'); return { committed: false }; }
  const changes = stageChanges(extraExcludes);
  if (!changes) { core.info('No file changes — nothing to commit.'); core.setOutput('committed', 'false'); return { committed: false }; }
  const { owner, repo } = context.repo;
  const commit = await createCommitOnBranch(github, `${owner}/${repo}`, branch, message, git(['rev-parse', 'HEAD']).trim(), changes);
  core.info(`Committed ${changes.additions.length} change(s), ${changes.deletions.length} deletion(s) to ${branch}: ${commit.url}`);
  core.setOutput('committed', 'true');
  core.setOutput('commit_oid', commit.oid);
  return { committed: true, commit };
}

// Shape 3: the working tree is the checked-out base tip plus a resolution. Land it on an existing branch as a merge
// commit whose parents are that branch's head and the base tip, so the branch moves forward without a force-push.
// createCommitOnBranch writes single-parent commits only, so this uses the Git Data API; GitHub signs the commit.
async function mergeToBranch({ github, context, core, branch, headOid, secondParentOid, message, extraExcludes }) {
  const changes = stageChanges(extraExcludes);
  if (!changes) { core.info('No file changes — nothing to merge.'); return { merged: false }; }
  const { owner, repo } = context.repo;
  const baseOid = git(['rev-parse', 'HEAD']).trim();
  const tree = [];
  for (const { path, contents } of changes.additions) {
    const { data: blob } = await github.rest.git.createBlob({ owner, repo, content: contents, encoding: 'base64' });
    const mode = git(['--literal-pathspecs', 'ls-files', '--stage', '--', path]).split(' ')[0];
    tree.push({ path, mode, type: 'blob', sha: blob.sha });
  }
  for (const { path } of changes.deletions) tree.push({ path, mode: '100644', type: 'blob', sha: null });
  const { data: base } = await github.rest.git.getCommit({ owner, repo, commit_sha: baseOid });
  const { data: created } = await github.rest.git.createTree({ owner, repo, base_tree: base.tree.sha, tree });
  const { data: commit } = await github.rest.git.createCommit({ owner, repo, message, tree: created.sha, parents: [headOid, secondParentOid || baseOid] });
  // force: false makes this a fast-forward from headOid; a head that moved since the read fails here.
  await github.rest.git.updateRef({ owner, repo, ref: `heads/${branch}`, sha: commit.sha, force: false });
  core.info(`Merged ${changes.additions.length} change(s), ${changes.deletions.length} deletion(s) into ${branch}: ${commit.sha}`);
  return { merged: true, commit };
}

// Shape 2: create a new branch off the checked-out HEAD, verified-commit the diff,
// and open a PR. Returns { opened, pr } (opened: false when there were no changes). autoMerge: false leaves native
// auto-merge off, as the human:review label does.
async function openPr({ github, context, core, branch, title, body, baseBranch, extraExcludes, repoWithOwner, labels, autoMerge = true }) {
  if (!branch || !title) { core.setFailed('openPr: branch and title are required'); return { opened: false }; }
  const [owner, repo] = repoWithOwner ? repoWithOwner.split('/') : [context.repo.owner, context.repo.repo];
  if (!owner || !repo) { core.setFailed('openPr: repoWithOwner must be owner/repo'); return { opened: false }; }
  const base = baseBranch || context.payload.repository?.default_branch || 'main';
  const changes = stageChanges(extraExcludes);
  if (!changes) { core.info('No file changes — no PR to open.'); core.setOutput('opened', 'false'); return { opened: false }; }

  const baseOid = git(['rev-parse', 'HEAD']).trim();
  try {
    await github.rest.git.createRef({ owner, repo, ref: `refs/heads/${branch}`, sha: baseOid });
  } catch (e) {
    if (e.status === 422) core.info(`Branch ${branch} already exists — reusing.`);
    else throw e;
  }
  await createCommitOnBranch(github, `${owner}/${repo}`, branch, title, baseOid, changes);
  const { data: pr } = await github.rest.pulls.create({ owner, repo, head: branch, base, title, body });
  // The opener enables native auto-merge; human:review keeps a person in the loop by leaving it off.
  if (labels?.length) await github.rest.issues.addLabels({ owner, repo, issue_number: pr.number, labels });
  if (labels?.includes('human:review') || !autoMerge) {
    core.setOutput('auto_merge', 'false');
  } else {
    try {
      await github.graphql(
        'mutation($id: ID!) { enablePullRequestAutoMerge(input: { pullRequestId: $id, mergeMethod: SQUASH }) { clientMutationId } }',
        { id: pr.node_id },
      );
      core.setOutput('auto_merge', 'true');
    } catch (e) {
      // A repo without auto-merge or squash still gets its PR; the warning keeps the miss visible.
      core.warning(`PR #${pr.number}: auto-merge not enabled (${e.message}); it will not merge by itself.`);
      core.setOutput('auto_merge', 'false');
    }
  }
  core.info(`Opened PR #${pr.number} (${changes.additions.length} change(s)) from ${branch}: ${pr.html_url}`);
  core.setOutput('opened', 'true');
  core.setOutput('pr_number', String(pr.number));
  return { opened: true, pr };
}

module.exports = { stageChanges, commitToBranch, mergeToBranch, openPr };

function parsePublishArgs(args) {
  const merge = args[0] === '--merge';
  const message = args[merge ? 1 : 0];
  if (!message || args.length !== (merge ? 2 : 1)) {
    throw new Error(`usage: node ${process.argv[1] || 'publish.js'} [--merge] "<commit message>"`);
  }
  return { merge, message };
}

function createGitHubClient(token) {
  const api = async (method, path, body) => {
    const response = await fetch(`https://api.github.com${path}`, {
      method,
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${token}`,
        'x-github-api-version': '2022-11-28',
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(`GitHub API ${method} ${path} failed (${response.status}): ${data.message || response.statusText}`);
    return data;
  };
  const repositoryPath = (owner, repo) => `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const refPath = (ref) => ref.split('/').map(encodeURIComponent).join('/');

  return {
    graphql: async (query, variables) => {
      const result = await api('POST', '/graphql', { query, variables });
      if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join('; '));
      return result.data;
    },
    rest: {
      git: {
        createBlob: async ({ owner, repo, ...body }) => ({ data: await api('POST', `${repositoryPath(owner, repo)}/git/blobs`, body) }),
        getCommit: async ({ owner, repo, commit_sha }) => ({ data: await api('GET', `${repositoryPath(owner, repo)}/git/commits/${encodeURIComponent(commit_sha)}`) }),
        createTree: async ({ owner, repo, ...body }) => ({ data: await api('POST', `${repositoryPath(owner, repo)}/git/trees`, body) }),
        createCommit: async ({ owner, repo, ...body }) => ({ data: await api('POST', `${repositoryPath(owner, repo)}/git/commits`, body) }),
        updateRef: async ({ owner, repo, ref, ...body }) => ({ data: await api('PATCH', `${repositoryPath(owner, repo)}/git/refs/${refPath(ref)}`, body) }),
      },
    },
  };
}

function syncLocalBranch(branch, commitSha) {
  git(['check-ref-format', '--branch', branch]);
  const current = git(['branch', '--show-current']).trim();
  if (current !== branch) throw new Error(`checked-out branch ${current || '(detached)'} does not match ${branch}`);
  const remoteRef = `refs/remotes/origin/${branch}`;
  const fetchEnv = {};
  if (process.env.GH_TOKEN) {
    const configIndex = Number(process.env.GIT_CONFIG_COUNT || 0);
    if (!Number.isSafeInteger(configIndex) || configIndex < 0) throw new Error('GIT_CONFIG_COUNT must be a non-negative integer');
    fetchEnv.GIT_CONFIG_COUNT = String(configIndex + 1);
    fetchEnv[`GIT_CONFIG_KEY_${configIndex}`] = 'http.https://github.com/.extraheader';
    fetchEnv[`GIT_CONFIG_VALUE_${configIndex}`] = `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${process.env.GH_TOKEN}`).toString('base64')}`;
  }
  git(['fetch', '--no-tags', 'origin', `+refs/heads/${branch}:${remoteRef}`], 'utf8', fetchEnv);
  const remoteSha = git(['rev-parse', remoteRef]).trim();
  if (remoteSha !== commitSha) throw new Error(`published commit ${commitSha} is not the fetched branch head ${remoteSha}`);
  git(['reset', '--hard', remoteRef]);
  const localSha = git(['rev-parse', 'HEAD']).trim();
  if (localSha !== commitSha) throw new Error(`local branch stopped at ${localSha} instead of ${commitSha}`);
  try {
    execFileSync('git', ['rev-parse', '--verify', 'MERGE_HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    throw new Error('merge state remains after resetting to the published head');
  } catch (error) {
    if (error.message === 'merge state remains after resetting to the published head') throw error;
    if (error.status !== 128) throw error;
  }
}

async function publishFromCommand(args = process.argv.slice(2), env = process.env, dependencies = {}) {
  const { merge, message } = parsePublishArgs(args);
  const [owner, repo, ...extra] = (env.GITHUB_REPOSITORY || '').split('/');
  if (!owner || !repo || extra.length) throw new Error('GITHUB_REPOSITORY must be owner/repository');
  if (!env.GH_TOKEN) throw new Error('GH_TOKEN is required');
  if (!env.HEAD_BRANCH) throw new Error('HEAD_BRANCH is required');

  const github = dependencies.github || createGitHubClient(env.GH_TOKEN);
  const context = { repo: { owner, repo } };
  const core = dependencies.core || { info() {}, setOutput() {}, setFailed(message) { throw new Error(message); } };
  const publish = merge ? (dependencies.mergeToBranch || mergeToBranch) : (dependencies.commitToBranch || commitToBranch);
  const options = { github, context, core, branch: env.HEAD_BRANCH, message, extraExcludes: ['.ai-llm-prompts'] };
  if (merge) {
    const runGit = dependencies.git || git;
    options.headOid = runGit(['rev-parse', 'HEAD']).trim();
    options.secondParentOid = runGit(['rev-parse', '--verify', 'MERGE_HEAD']).trim();
  }
  const result = await publish(options);
  const published = merge ? result?.merged : result?.committed;
  if (!published) throw new Error('nothing staged; no commit was published');
  const commitSha = merge ? result.commit?.sha : result.commit?.oid;
  if (!commitSha) throw new Error('the GitHub API did not return the published commit SHA');
  (dependencies.syncLocalBranch || syncLocalBranch)(env.HEAD_BRANCH, commitSha);
  return commitSha;
}

module.exports.parsePublishArgs = parsePublishArgs;
module.exports.createGitHubClient = createGitHubClient;
module.exports.publishFromCommand = publishFromCommand;

if (require.main === module) {
  publishFromCommand()
    .then((sha) => process.stdout.write(`${sha}\n`))
    .catch((error) => {
      const reason = String(error?.message || error).split(/\r?\n/, 1)[0];
      process.stderr.write(`${reason || 'publish failed'}\n`);
      process.exitCode = 1;
    });
}
