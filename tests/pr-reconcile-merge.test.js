const { mock, describe, it, expect, beforeEach, afterEach } = require('bun:test');
const { createMockCore, createMockContext, createMockGithub } = require('./helpers.js');
const run = require('../.github/scripts/pr-reconcile/reconcile.js');
const { majorRelease } = require('../.github/scripts/pr-reconcile/merge.js');

function pr(overrides = {}) {
  return {
    number: 7,
    state: 'open',
    draft: false,
    mergeable_state: 'clean',
    title: 'fix: something',
    head: { ref: 'fix/x', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } },
    base: { ref: 'main', repo: { full_name: 'test-owner/test-repo', default_branch: 'main' } },
    user: { login: 'agent-app[bot]', type: 'Bot' },
    labels: [],
    body: '',
    ...overrides,
  };
}

const green = (name) => ({ name, status: 'completed', conclusion: 'success', app: { slug: 'github-actions' } });

// A promote/<version> pull request into main on a git-flow repository.
const promotion = (overrides = {}) => pr({
  title: 'chore(release): promote 2.29.0 to main',
  head: { ref: 'promote/2.29.0', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } },
  base: { ref: 'main', repo: { full_name: 'test-owner/test-repo', default_branch: 'develop' } },
  ...overrides,
});

const releaseCommits = (version) => [{ commit: { message: `chore(develop): release ${version}`, committer: { date: '2026-11-20T00:00:00Z' } } }];

function github(prData, { checks = [green('lint'), green('AI Merge Gate / AI Merge Gate')], statuses = [], live = {}, commits = [], comments = [], rules = [], protection = {}, statusesError = false } = {}) {
  const gh = createMockGithub();
  gh.rest.repos.getBranchRules = mock();
  gh.rest.repos.getBranchProtection = mock().mockResolvedValue({ data: protection });
  gh.rest.repos.listCommitStatusesForRef = mock();
  gh.rest.pulls.get.mockResolvedValue({ data: prData });
  gh.rest.pulls.merge = mock().mockResolvedValue({});
  gh.rest.pulls.listCommits = mock();
  gh.rest.issues.createComment = mock().mockResolvedValue({});
  gh.rest.repos.getCombinedStatusForRef = mock().mockResolvedValue({ data: { statuses } });
  gh.rest.repos.createCommitStatus = mock().mockResolvedValue({});
  gh.paginate.mockImplementation(async (fn) => {
    if (fn === gh.rest.repos.getBranchRules) return rules;
    if (fn === gh.rest.repos.listCommitStatusesForRef) {
      if (statusesError) throw new Error('unreadable');
      return statuses;
    }
    return (fn === gh.rest.pulls.listCommits ? commits
    : fn === gh.rest.issues.listComments ? comments
    : checks);
  });
  gh.graphql = mock(async (query) => (query.startsWith('mutation') ? {} : {
    repository: {
      pullRequest: {
        id: 'PR_1', headRefOid: 'head1', reviewDecision: null, autoMergeRequest: null,
        reviewThreads: { nodes: [] }, ...live,
      },
    },
  }));
  return gh;
}

describe('sweep merge', () => {
  let core;
  beforeEach(() => {
    core = createMockCore();
    core.summary = { addRaw: mock(function addRaw() { return this; }), write: mock().mockResolvedValue() };
    run.retryDelayMs = 0;
    for (const name of ['CI_FIX_WORKFLOW', 'CI_FIX_SKIP_CHECKS', 'RESOLVER_REPO', 'PR_RECONCILE_EXCLUDE_REPOS']) delete process.env[name];
    delete process.env.SWEEP_OWNER;
    delete process.env.BASE_REF;
    process.env.PR_NUMBER = '7';
    process.env.MERGE_ENABLED = 'true';
  });

  afterEach(() => {
    delete process.env.MERGE_ENABLED;
    delete process.env.MERGE_GATE_BOT_ID;
    delete process.env.MERGE_GATE_STATUS_APP_BOT_IDS;
  });

  const reconcileOne = async (gh) => (await run({ github: gh, context: createMockContext(), core }))[0];

  it('merges a green head that has a recorded CI fix, and leaves a red one alone', async () => {
    process.env.CI_FIX_WORKFLOW = 'ci-fix.yml';
    const now = new Date().toISOString();
    const statuses = [{ context: 'pr-reconcile', state: 'success', description: 'ci-fix', created_at: now, updated_at: now }];
    const greenHead = github(pr(), { statuses });
    expect(await reconcileOne(greenHead)).toMatchObject({ action: 'ci-fix', outcome: 'already-done', merge: { outcome: 'merged' } });
    const red = { name: 'lint', status: 'completed', conclusion: 'failure', app: { slug: 'github-actions' } };
    const redHead = github(pr(), { statuses, checks: [red, green('AI Merge Gate / AI Merge Gate')] });
    expect((await reconcileOne(redHead)).merge.outcome).not.toBe('merged');
    expect(redHead.rest.pulls.merge).not.toHaveBeenCalled();
  });

  it('squash-merges a green bot pull request at its exact head and writes the summary', async () => {
    const gh = github(pr());
    const event = await reconcileOne(gh);
    expect(gh.rest.pulls.merge).toHaveBeenCalledWith({ owner: 'test-owner', repo: 'test-repo', pull_number: 7, sha: 'head1', merge_method: 'squash' });
    expect(event.merge).toEqual({ outcome: 'merged', reason: '', disarmed: false });
    expect(core.summary.addRaw.mock.calls[0][0]).toContain('| test-owner/test-repo#7 | merged | - | no |');
  });

  it('uses a merge commit into main on a git-flow repository', async () => {
    const gh = github(pr({ head: { ref: 'hotfix/x', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } }, base: { ref: 'main', repo: { full_name: 'test-owner/test-repo', default_branch: 'develop' } } }));
    await reconcileOne(gh);
    expect(gh.rest.pulls.merge.mock.calls[0][0].merge_method).toBe('merge');
  });

  it('does nothing while MERGE_ENABLED is off', async () => {
    delete process.env.MERGE_ENABLED;
    delete process.env.MERGE_GATE_BOT_ID;
    delete process.env.MERGE_GATE_STATUS_APP_BOT_IDS;
    const gh = github(pr());
    const event = await reconcileOne(gh);
    expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
    expect(event.merge).toBeUndefined();
    expect(core.summary.addRaw).not.toHaveBeenCalled();
  });

  const skips = [
    ['not-bot', pr({ user: { login: 'someone', type: 'User' } }), {}],
    ['draft', pr({ draft: true }), {}],
    ['label:human:review', pr({ labels: [{ name: 'human:review' }] }), {}],
    ['label:needs-lead', pr({ labels: [{ name: 'needs-lead' }] }), {}],
    ['held', pr({ labels: [{ name: 'merge-hold' }] }), {}],
    ['zcode-branch', pr({ head: { ref: 'agent/zcode/j-1', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } } }), {}],
    ['sandbox-author', pr({ user: { login: 'jacobs-agent-smith[bot]', type: 'Bot' } }), {}],
    ['renovate-soak', pr({ head: { ref: 'renovate/lock-file-maintenance', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } } }), {}],
    ['promotion', promotion({ head: { ref: 'develop', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } } }), {}],
    ['stacked:fix/base', pr({ base: { ref: 'fix/base', repo: { full_name: 'test-owner/test-repo', default_branch: 'main' } } }), {}],
    ['stacked:fix/base', pr({ base: { ref: 'fix/base', repo: { full_name: 'test-owner/test-repo', default_branch: 'develop' } } }), {}],
    ['state:blocked', pr({ mergeable_state: 'blocked' }), {}],
    ['head-moved', pr(), { live: { headRefOid: 'head2' } }],
    ['changes-requested', pr(), { live: { reviewDecision: 'CHANGES_REQUESTED' } }],
    ['unresolved-threads', pr(), { live: { reviewThreads: { nodes: [{ isResolved: true }, { isResolved: false }] } } }],
    ['checks-pending', pr(), { checks: [{ ...green('lint'), status: 'in_progress', conclusion: null }] }],
    ['check:Code review', pr(), { checks: [green('AI Merge Gate'), { ...green('Code review'), conclusion: 'failure' }] }],
    ['check:lint', pr(), { checks: [green('AI Merge Gate'), { ...green('lint'), conclusion: 'cancelled' }] }],
    ['status:ext-ci', pr(), { statuses: [{ context: 'ext-ci', state: 'pending' }] }],
    ['no-gate-success', pr(), { checks: [green('lint')] }],
    ['no-gate-success', pr(), { checks: [green('lint'), green('Merge Gate')] }],
    ['no-gate-success', pr({ user: { login: 'renovate[bot]', type: 'Bot' } }), { checks: [green('lint')] }],
    ['no-gate-success', pr({ user: { login: 'renovate[bot]', type: 'Bot' } }),
      { checks: [green('lint'), { ...green('AI Merge Gate'), conclusion: 'neutral' }, green('Merge Gate')] }],
    ['no-checks', pr(), { checks: [] }],
  ];
  for (const [reason, data, options] of skips) {
    it(`skips with reason ${reason}`, async () => {
      const gh = github(data, options);
      const event = await reconcileOne(gh);
      expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
      expect(event.merge).toMatchObject({ outcome: 'merge-skip', reason });
    });
  }

  it('keeps the auto-merge the promotion workflow armed on a promotion', async () => {
    const gh = github(promotion(), { commits: releaseCommits('2.29.0'), live: { autoMergeRequest: { enabledAt: '2026-11-28T00:00:00Z' } } });
    const event = await reconcileOne(gh);
    expect(event.merge).toEqual({ outcome: 'merged', reason: '', disarmed: false });
  });

  it('holds a release-please pull request until it has been open four hours', async () => {
    const head = { ref: 'release-please--branches--develop', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } };
    const base = { ref: 'develop', repo: { full_name: 'test-owner/test-repo', default_branch: 'develop' } };
    const opened = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const young = github(pr({ head, base, title: 'chore(develop): release 2.17.0', created_at: opened(3.9) }));
    expect((await reconcileOne(young)).merge).toMatchObject({ outcome: 'merge-skip', reason: 'release-batch' });
    expect(young.rest.pulls.merge).not.toHaveBeenCalled();
    const old = github(pr({ head, base, title: 'chore(develop): release 2.17.0', created_at: opened(4.1) }));
    expect((await reconcileOne(old)).merge.outcome).toBe('merged');
    const renovate = github(pr({ user: { login: 'renovate[bot]', type: 'Bot' }, created_at: opened(0.1) }));
    expect((await reconcileOne(renovate)).merge.outcome).toBe('merged');
  });

  it('merges a release-please pull request but never a major release', async () => {
    const head = { ref: 'release-please--branches--develop', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } };
    const base = { ref: 'develop', repo: { full_name: 'test-owner/test-repo', default_branch: 'develop' } };
    const minor = github(pr({ head, base, title: 'chore(develop): release 2.17.0' }));
    expect((await reconcileOne(minor)).merge.outcome).toBe('merged');
    const major = github(pr({ head, base, title: 'chore(develop): release 3.0.0' }));
    expect((await reconcileOne(major)).merge.reason).toBe('major-release');
  });

  it('passes a Renovate, release-please or promotion pull request on the repository Merge Gate when no AI gate ran', async () => {
    const repoGate = { checks: [green('lint'), green('CI / Merge Gate')], commits: releaseCommits('2.29.0') };
    const renovate = github(pr({ user: { login: 'renovate[bot]', type: 'Bot' } }), repoGate);
    expect((await reconcileOne(renovate)).merge.outcome).toBe('merged');
    const head = { ref: 'release-please--branches--main', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } };
    const release = github(pr({ head, title: 'chore(main): release 2.17.0' }), repoGate);
    expect((await reconcileOne(release)).merge.outcome).toBe('merged');
    const promoted = github(promotion(), repoGate);
    expect((await reconcileOne(promoted)).merge.outcome).toBe('merged');
    expect(promoted.rest.pulls.merge.mock.calls[0][0].merge_method).toBe('merge');
  });

  it('treats only declared Renovate Apps as Renovate, and a major update still needs the AI gate', async () => {
    const repoGate = { checks: [green('lint'), green('CI / Merge Gate')] };
    const branch = (ref) => ({ ref, sha: 'head1', repo: { full_name: 'test-owner/test-repo' } });
    const updateApp = { login: 'jacobpevans-release-please[bot]', type: 'Bot' };
    expect((await reconcileOne(github(pr({ user: updateApp, head: branch('renovate/first-party') }), repoGate))).merge.outcome)
      .toBe('merged');
    expect((await reconcileOne(github(pr({ head: branch('renovate/first-party') }), repoGate))).merge.reason)
      .toBe('no-gate-success');
    expect((await reconcileOne(github(pr({ user: updateApp, head: branch('fix/x') }), repoGate))).merge.reason)
      .toBe('no-gate-success');
    const renovate = { login: 'renovate[bot]', type: 'Bot' };
    const majors = [
      pr({ user: renovate, head: branch('renovate/foo-2.x'), labels: [{ name: 'update:major' }] }),
      pr({ user: renovate, head: branch('renovate/major-all') }),
      pr({ user: renovate, head: branch('renovate/foo-2.x'), body: '| Package | Type | Update | Change |\n|---|---|---|---|\n| foo | action | major | `v1` -> `v2` |' }),
    ];
    for (const major of majors) {
      expect((await reconcileOne(github(major, repoGate))).merge.reason).toBe('no-gate-success');
    }
  });

  it('refreshes a head that has no AI gate run, only where the repository runs the gate', async () => {
    const gateWorkflow = [{ name: 'AI Merge Gate', state: 'active' }];
    const build = (data, workflows) => {
      const gh = github(data, { checks: [green('lint')] });
      gh.rest.actions.listRepoWorkflows = mock();
      gh.rest.pulls.updateBranch = mock().mockResolvedValue({});
      gh.rest.pulls.update = mock().mockResolvedValue({});
      const paginate = gh.paginate.getMockImplementation();
      gh.paginate.mockImplementation(async (fn, ...rest) => (fn === gh.rest.actions.listRepoWorkflows ? workflows : paginate(fn, ...rest)));
      return gh;
    };
    const agent = build(pr(), gateWorkflow);
    expect((await reconcileOne(agent)).merge).toMatchObject({ outcome: 'merge-skip', reason: 'no-gate-success', refresh: 'updated' });
    expect(agent.rest.pulls.updateBranch).toHaveBeenCalledTimes(1);

    const noWorkflow = build(pr(), [{ name: 'AI Merge Gate', state: 'disabled_manually' }]);
    expect((await reconcileOne(noWorkflow)).merge.refresh).toBe('no-gate-workflow');
    expect(noWorkflow.rest.pulls.updateBranch).not.toHaveBeenCalled();

    const current = build(pr(), gateWorkflow);
    current.rest.pulls.updateBranch.mockRejectedValue(Object.assign(new Error('x'), { status: 422 }));
    expect((await reconcileOne(current)).merge.refresh).toBe('up-to-date');

    const box = '- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check this box';
    const renovate = build(pr({ user: { login: 'renovate[bot]', type: 'Bot' }, labels: [{ name: 'update:major' }], body: box }), gateWorkflow);
    expect((await reconcileOne(renovate)).merge.refresh).toBe('rebase-requested');
    expect(renovate.rest.pulls.updateBranch).not.toHaveBeenCalled();

    const ran = github(pr(), { checks: [green('lint'), { ...green('AI Merge Gate'), conclusion: 'neutral' }] });
    expect((await reconcileOne(ran)).merge.refresh).toBeUndefined();
  });

  it('judges only the newest run of each check name within a check suite', async () => {
    const gate = { ...green('AI Merge Gate'), id: 1, check_suite: { id: 10 } };
    const lint = (id, suite, conclusion = 'success') => ({ ...green('lint'), id, conclusion, check_suite: { id: suite } });
    const rerunGreen = github(pr(), { checks: [gate, lint(2, 20, 'failure'), lint(3, 20)] });
    expect((await reconcileOne(rerunGreen)).merge.outcome).toBe('merged');
    const rerunRed = github(pr(), { checks: [gate, lint(3, 20, 'failure'), lint(2, 20)] });
    expect((await reconcileOne(rerunRed)).merge.reason).toBe('check:lint');
    const otherSuiteRed = github(pr(), { checks: [gate, lint(2, 20, 'failure'), lint(3, 30)] });
    expect((await reconcileOne(otherSuiteRed)).merge.reason).toBe('check:lint');
    const stuckStatus = github(pr(), { checks: [gate, { ...lint(2, 20), status: 'in_progress' }] });
    expect((await reconcileOne(stuckStatus)).merge.outcome).toBe('merged');
  });

  it('ignores skipped gate runs when choosing the newest verdict gate', async () => {
    const gateRun = (name, id, suite, conclusion) => ({
      ...green(name), id, conclusion, check_suite: { id: suite },
    });
    const successThenSkipped = github(pr(), { checks: [
      gateRun('AI Merge Gate', 1, 10, 'success'), gateRun('AI Merge Gate', 2, 20, 'skipped'),
    ] });
    expect((await reconcileOne(successThenSkipped)).merge.reason).toBe('');

    const skippedOnly = github(pr(), { checks: [gateRun('AI Merge Gate', 2, 20, 'skipped')] });
    expect((await reconcileOne(skippedOnly)).merge.reason).toBe('no-gate-success');

    const failureThenSkipped = github(pr(), { checks: [
      gateRun('AI Merge Gate', 1, 10, 'failure'), gateRun('AI Merge Gate', 2, 20, 'skipped'),
    ] });
    expect((await reconcileOne(failureThenSkipped)).merge.reason).toBe('check:AI Merge Gate');

    const renovate = pr({ user: { login: 'renovate[bot]', type: 'Bot' }, head: { ref: 'renovate/foo', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } } });
    const repoGateSuccessThenSkipped = github(renovate, { checks: [
      gateRun('AI Merge Gate', 1, 10, 'skipped'),
      gateRun('Merge Gate', 2, 20, 'success'), gateRun('Merge Gate', 3, 30, 'skipped'),
    ] });
    expect((await reconcileOne(repoGateSuccessThenSkipped)).merge.reason).toBe('');
  });

  it('lets a later run replace the runs of a cancelled workflow run, and nothing else', async () => {
    const run = (name, id, suite, conclusion = 'success') => ({ ...green(name), id, conclusion, check_suite: { id: suite } });
    const superseded = [run('scan', 1, 10, 'cancelled'), run('AI Merge Gate', 2, 10, 'failure')];
    const replaced = github(pr(), { checks: [...superseded, run('scan', 3, 20), run('AI Merge Gate', 4, 20)] });
    expect((await reconcileOne(replaced)).merge.outcome).toBe('merged');
    const partly = github(pr(), { checks: [...superseded, run('AI Merge Gate', 4, 20)] });
    expect((await reconcileOne(partly)).merge.reason).toBe('check:scan');
    const older = github(pr(), { checks: [run('scan', 5, 10, 'cancelled'), run('AI Merge Gate', 6, 10, 'failure'), run('scan', 3, 20), run('AI Merge Gate', 4, 20)] });
    expect((await reconcileOne(older)).merge.reason).toMatch(/^check:/);
  });

  it('merges a green promotion with a merge commit and never touches its labels', async () => {
    const gh = github(promotion(), { commits: releaseCommits('2.29.0') });
    const event = await reconcileOne(gh);
    expect(gh.rest.pulls.merge).toHaveBeenCalledTimes(1);
    expect(gh.rest.pulls.merge).toHaveBeenCalledWith({ owner: 'test-owner', repo: 'test-repo', pull_number: 7, sha: 'head1', merge_method: 'merge' });
    expect(event.merge).toEqual({ outcome: 'merged', reason: '', disarmed: false });
    expect(gh.rest.issues.createComment).not.toHaveBeenCalled();
    expect(gh.rest.issues.addLabels).not.toHaveBeenCalled();
  });

  it('holds a promotion while any check is red, pending, or missing', async () => {
    for (const [reason, options] of [
      ['check:lint', { checks: [green('AI Merge Gate / AI Merge Gate'), { ...green('lint'), conclusion: 'failure' }] }],
      ['checks-pending', { checks: [{ ...green('AI Merge Gate / AI Merge Gate'), status: 'in_progress', conclusion: null }] }],
      ['no-checks', { checks: [] }],
    ]) {
      const gh = github(promotion(), { commits: releaseCommits('2.29.0'), ...options });
      const event = await reconcileOne(gh);
      expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
      expect(gh.rest.issues.createComment).not.toHaveBeenCalled();
      expect(event.merge).toMatchObject({ outcome: 'merge-skip', reason });
    }
  });

  it('skips a promotion whose head moved after the read', async () => {
    const gh = github(promotion(), { commits: releaseCommits('2.29.0'), live: { headRefOid: 'head2' } });
    const event = await reconcileOne(gh);
    expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
    expect(gh.rest.issues.createComment).not.toHaveBeenCalled();
    expect(event.merge).toMatchObject({ outcome: 'merge-skip', reason: 'head-moved' });
  });

  it('skips a major promotion with one human-merge note, posted at most once', async () => {
    const commits = [
      { commit: { message: 'feat: more work', committer: { date: '2026-11-19T00:00:00Z' } } },
      { commit: { message: 'chore(develop): release 3.0.0', committer: { date: '2026-11-20T00:00:00Z' } } },
    ];
    const gh = github(promotion(), { commits });
    const event = await reconcileOne(gh);
    expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
    expect(event.merge).toMatchObject({ outcome: 'merge-skip', reason: 'major-release' });
    expect(gh.rest.issues.createComment).toHaveBeenCalledTimes(1);
    expect(gh.rest.issues.createComment.mock.calls[0][0].body).toContain('<!-- pr-reconcile:major-promotion -->');
    expect(gh.rest.issues.addLabels).not.toHaveBeenCalled();

    const again = github(promotion(), { commits, comments: [{ body: 'noted\n\n<!-- pr-reconcile:major-promotion -->' }] });
    await reconcileOne(again);
    expect(again.rest.issues.createComment).not.toHaveBeenCalled();
  });

  it('holds a promotion when any release it carries is major, not only the newest', async () => {
    const commits = [
      { commit: { message: 'chore(develop): release 3.0.0', committer: { date: '2026-11-19T00:00:00Z' } } },
      { commit: { message: 'chore(develop): release 3.1.0', committer: { date: '2026-11-20T00:00:00Z' } } },
    ];
    const gh = github(promotion(), { commits });
    const event = await reconcileOne(gh);
    expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
    expect(event.merge).toMatchObject({ outcome: 'merge-skip', reason: 'major-release' });
  });

  it('merges a promotion whose releases are all minor or patch', async () => {
    const commits = [
      { commit: { message: 'chore(develop): release 2.28.1', committer: { date: '2026-11-19T00:00:00Z' } } },
      { commit: { message: 'chore(develop): release 2.29.0', committer: { date: '2026-11-20T00:00:00Z' } } },
    ];
    const gh = github(promotion(), { commits });
    const event = await reconcileOne(gh);
    expect(event.merge.outcome).toBe('merged');
  });

  it('detects a major release in the title or a changelog heading only', () => {
    const head = { ref: 'release-please--branches--main' };
    expect(majorRelease({ head, title: 'chore: release main', body: '## [1.0.0](https://example.com) (2026-11-20)' })).toBe(true);
    expect(majorRelease({ head, title: 'chore(main): release v4.0.0', body: '' })).toBe(true);
    expect(majorRelease({ head, title: 'chore(main): release 2.10.0', body: '* bump dep to 5.0.0' })).toBe(false);
    expect(majorRelease({ head: { ref: 'fix/x' }, title: 'release 3.0.0', body: '' })).toBe(false);
  });

  it('disarms auto-merge on an agent pull request even when it skips the merge', async () => {
    const gh = github(pr({ draft: true }), { live: { autoMergeRequest: { enabledAt: '2026-11-20T00:00:00Z' } } });
    const event = await reconcileOne(gh);
    expect(gh.graphql.mock.calls.some(([query, vars]) => query.includes('disablePullRequestAutoMerge') && vars.id === 'PR_1')).toBe(true);
    expect(event.merge).toMatchObject({ outcome: 'merge-skip', reason: 'draft', disarmed: true });
  });

  it('leaves auto-merge armed on a release-please pull request', async () => {
    const head = { ref: 'release-please--branches--main', sha: 'head1', repo: { full_name: 'test-owner/test-repo' } };
    const gh = github(pr({ head, title: 'chore(main): release 2.17.0' }), { live: { autoMergeRequest: { enabledAt: 'x' } } });
    await reconcileOne(gh);
    expect(gh.graphql.mock.calls.some(([query]) => query.includes('disablePullRequestAutoMerge'))).toBe(false);
  });

  it('reports a failed merge call without throwing', async () => {
    const gh = github(pr());
    gh.rest.pulls.merge.mockRejectedValue(Object.assign(new Error('head moved'), { status: 409 }));
    const event = await reconcileOne(gh);
    expect(event.merge).toMatchObject({ outcome: 'merge-error:409', reason: 'api' });
  });
  describe('classified gate adoption', () => {
    const gate = 'gate / AI Merge Gate';
    const required = (context, integration_id = 99) => ({ context, integration_id });
    const rule = (checks) => [{ type: 'required_status_checks', parameters: { required_status_checks: checks } }];
    const check = (name, overrides = {}) => ({ ...green(name), id: 10, head_sha: 'head1', app: { id: 99 }, ...overrides });
    const verdict = (description = 'class=STANDARD', overrides = {}) => ({
      context: 'merge-gate/classification', state: 'success', id: 20,
      creator: { id: 42 }, description, created_at: '2026-01-01T00:00:00Z', ...overrides,
    });
    const build = (options = {}, data = pr()) => github(data, {
      rules: rule([required(gate), required('CI / Merge Gate'), required('Plan Gate')]),
      checks: [check(gate), check('CI / Merge Gate'), check('Plan Gate')],
      statuses: [verdict()], live: { autoMergeRequest: { enabledAt: 'now' } }, ...options,
    });
    beforeEach(() => { process.env.MERGE_GATE_BOT_ID = '42'; });

    for (const classification of ['TRIVIAL', 'STANDARD']) {
      it(`merges ${classification} at exact head and preserves native auto-merge despite advisory cancellation`, async () => {
        const gh = build({ statuses: [verdict(`class=${classification}`)], checks: [
          check(gate), check('CI / Merge Gate'), check('Plan Gate'), check('advisory', { conclusion: 'cancelled' }),
        ] });
        expect((await reconcileOne(gh)).merge).toMatchObject({ outcome: 'merged', disarmed: false });
        expect(gh.rest.pulls.merge.mock.calls[0][0].sha).toBe('head1');
        expect(gh.paginate.mock.calls.some(([fn, args]) => fn === gh.rest.repos.listCommitStatusesForRef && args.ref === 'head1')).toBe(true);
        expect(gh.paginate.mock.calls.some(([fn, args]) => fn === gh.rest.repos.getBranchRules && args.branch === 'main')).toBe(true);
      });
    }
    for (const [name, statuses] of [
      ['risky', [verdict('class=RISKY')]], ['missing', []], ['unknown', [verdict('class=UNKNOWN')]],
      ['wrong creator', [verdict('class=TRIVIAL', { creator: { id: 43 } })]],
      ['failed', [verdict('class=STANDARD', { state: 'failure' })]],
      ['pending', [verdict('class=STANDARD', { state: 'pending' })]],
      ['superseded', [verdict(), verdict('class=RISKY', { id: 21 })]],
      ['spoof after trusted', [verdict(), verdict('class=TRIVIAL', { id: 21, creator: { id: 43 } })]],
      ['extra description', [verdict('class=STANDARD extra')]],
    ]) {
      it(`blocks and disarms ${name} classification`, async () => {
        const gh = build({ statuses });
        expect((await reconcileOne(gh)).merge).toMatchObject({ outcome: 'merge-skip', reason: 'classification-untrusted-or-held', disarmed: true });
        expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
      });
    }
    it('fails closed without configured identity or readable statuses', async () => {
      delete process.env.MERGE_GATE_BOT_ID;
    delete process.env.MERGE_GATE_STATUS_APP_BOT_IDS;
      expect((await reconcileOne(build())).merge.reason).toBe('classification-untrusted-or-held');
      process.env.MERGE_GATE_BOT_ID = '42';
      expect((await reconcileOne(build({ statusesError: true }))).merge.reason).toBe('classification-unreadable');
    });
    for (const overrides of [
      { conclusion: 'failure' }, { conclusion: 'cancelled' }, { conclusion: 'skipped' }, { conclusion: 'neutral' },
      { conclusion: 'unknown' }, { status: 'in_progress', conclusion: null }, { head_sha: 'old' }, { app: { id: 100 } },
    ]) {
      it(`blocks required check ${JSON.stringify(overrides)}`, async () => {
        const gh = build({ checks: [check(gate), check('CI / Merge Gate'), check('Plan Gate', overrides)] });
        expect((await reconcileOne(gh)).merge.outcome).toBe('merge-skip');
        expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
      });
    }
    it('blocks missing plan gate and latest required failure', async () => {
      expect((await reconcileOne(build({ checks: [check(gate), check('CI / Merge Gate')] }))).merge.reason).toBe('required-missing:Plan Gate');
      expect((await reconcileOne(build({ checks: [check(gate), check('CI / Merge Gate'), check('Plan Gate'), check('Plan Gate', { id: 11, conclusion: 'failure' })] }))).merge.reason).toBe('required-check:Plan Gate');
    });
    it('includes classic required contexts for adopters and fails closed when classic rules are unreadable', async () => {
      const gh = build({ protection: { required_status_checks: { contexts: ['external'] } } });
      expect((await reconcileOne(gh)).merge.reason).toBe('required-missing:external');
      const denied = build();
      denied.rest.repos.getBranchProtection.mockRejectedValue({ status: 403 });
      expect((await reconcileOne(denied)).merge.reason).toBe('required-rules-unreadable');
      expect(denied.rest.pulls.merge).not.toHaveBeenCalled();
      const absent = build();
      absent.rest.repos.getBranchProtection.mockRejectedValue({ status: 404 });
      expect((await reconcileOne(absent)).merge.outcome).toBe('merged');
    });
    it('blocks required pending status and accepts a successful unpinned status', async () => {
      const options = { protection: { required_status_checks: { contexts: ['external'] } } };
      expect((await reconcileOne(build({ ...options, statuses: [verdict(), { context: 'external', state: 'pending' }] }))).merge.reason).toBe('required-status:external');
      expect((await reconcileOne(build({ ...options, statuses: [verdict(), { context: 'external', state: 'success' }] }))).merge.outcome).toBe('merged');
    });
    it('keeps non-adopter behavior and does not read classic protection', async () => {
      const gh = build({ rules: rule([required('AI Merge Gate / AI Merge Gate')]), statuses: [] });
      expect((await reconcileOne(gh)).merge).toMatchObject({ outcome: 'merged', disarmed: true });
      expect(gh.rest.repos.getBranchProtection).not.toHaveBeenCalled();
    });
    it('fails closed on unreadable active rules', async () => {
      const gh = build();
      gh.paginate.mockRejectedValue(new Error('denied'));
      expect((await reconcileOne(gh)).merge.reason).toBe('required-rules-unreadable');
      expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
    });
    it('disarms adopted holds and retains sandbox restrictions', async () => {
      expect((await reconcileOne(build({}, pr({ labels: [{ name: 'merge-hold' }] })))).merge).toMatchObject({ outcome: 'merge-skip', disarmed: true });
      expect((await reconcileOne(build({}, pr({ user: { login: 'jacobs-agent-smith[bot]', type: 'Bot' } })))).merge.reason).toBe('sandbox-author');
    });
    it('disarms major promotions and retains the existing foreign-source exclusion', async () => {
      const promoted = build({ commits: releaseCommits('3.0.0') }, promotion());
      expect((await reconcileOne(promoted)).merge).toMatchObject({ reason: 'major-release', disarmed: true });
      const foreign = build({}, pr({ head: { ref: 'fix/x', sha: 'head1', repo: { full_name: 'other/repo' } } }));
      expect((await reconcileOne(foreign)).merge).toBeUndefined();
      expect(foreign.rest.pulls.merge).not.toHaveBeenCalled();
    });
    it('retains exact-head and review holds for adopters', async () => {
      for (const [live, reason] of [
        [{ headRefOid: 'head2' }, 'head-moved'],
        [{ reviewDecision: 'CHANGES_REQUESTED' }, 'changes-requested'],
        [{ reviewThreads: { nodes: [{ isResolved: false }] } }, 'unresolved-threads'],
      ]) {
        const gh = build({ live: { autoMergeRequest: { enabledAt: 'now' }, ...live } });
        expect((await reconcileOne(gh)).merge).toMatchObject({ reason, disarmed: true });
        expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
      }
    });

    describe('pinned native commit status', () => {
      const native = (overrides = {}) => ({ context: 'Terrakube Plan', id: 30, state: 'success', creator: { id: 51 }, ...overrides });
      const withNative = (statuses = [native()]) => build({
        rules: rule([required(gate), required('CI / Merge Gate'), required('Terrakube Plan', 101)]),
        statuses: [verdict(), ...statuses],
      });
      for (const mapping of ['{"101":51}', '{"101":"51"}']) {
        it(`accepts the configured App-to-bot mapping ${mapping}`, async () => {
          process.env.MERGE_GATE_STATUS_APP_BOT_IDS = mapping;
          const gh = withNative();
          expect((await reconcileOne(gh)).merge.outcome).toBe('merged');
          expect(gh.rest.pulls.merge).toHaveBeenCalledTimes(1);
        });
      }
      for (const mapping of ['', '{}', '{bad', 'null', '[]', '"101"', '{"101":52}', '{"102":51}',
        '{"101":true}', '{"101":""}', '{"101":0}', '{"101":51,"bad":52}']) {
        it(`blocks a missing, wrong, or malformed status mapping ${mapping}`, async () => {
          process.env.MERGE_GATE_STATUS_APP_BOT_IDS = mapping;
          const gh = withNative();
          expect((await reconcileOne(gh)).merge.reason).toBe('required-missing:Terrakube Plan');
          expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
        });
      }
      it('uses only the latest status and rejects wrong creators and non-success states', async () => {
        process.env.MERGE_GATE_STATUS_APP_BOT_IDS = '{"101":51}';
        for (const overrides of [{ creator: { id: 52 } }, { creator: undefined }, { state: 'failure' }, { state: 'pending' }, { state: 'unknown' }]) {
          const gh = withNative([native(), native({ id: 31, ...overrides })]);
          expect((await reconcileOne(gh)).merge.outcome).toBe('merge-skip');
          expect(gh.rest.pulls.merge).not.toHaveBeenCalled();
        }
      });
      it('preserves Check Run App verification without a status mapping', async () => {
        process.env.MERGE_GATE_STATUS_APP_BOT_IDS = '{bad';
        expect((await reconcileOne(build())).merge.outcome).toBe('merged');
        const gh = build({ checks: [check(gate), check('CI / Merge Gate'), check('Plan Gate', { app: { id: 101 } })] });
        expect((await reconcileOne(gh)).merge.reason).toBe('required-missing:Plan Gate');
      });
    });

  });

});
