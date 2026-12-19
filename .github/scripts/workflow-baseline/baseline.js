// Workflow baseline: rules every workflow of a repository meets.
//   timeout     every job that runs steps sets timeout-minutes
//   concurrency a workflow that runs on pull requests declares a concurrency group and states cancel-in-progress;
//               true cancels the superseded run, false is a stated decision to let it finish
//   pin         no `uses:` names a moving branch (main, master, develop, HEAD); internal refs use a release tag
//
// Run with bun. Each argument is a workflow file or a directory of workflow files; the default is .github/workflows.
//   bun .github/scripts/workflow-baseline/baseline.js [path ...]
// Exits 1 and prints `file: job: rule: message` for each violation.
const { readdirSync, readFileSync, statSync } = require('fs');
const { join } = require('path');

const MOVING_REFS = new Set(['main', 'master', 'develop', 'HEAD']);
const PULL_REQUEST_EVENTS = ['pull_request', 'pull_request_target', 'pull_request_review', 'pull_request_review_comment'];

function triggers(workflow) {
  const on = workflow.on ?? workflow[true];
  if (typeof on === 'string') return [on];
  if (Array.isArray(on)) return on;
  return on !== null && typeof on === 'object' ? Object.keys(on) : [];
}

// A group with no `cancel-in-progress` leaves the choice to the default; the baseline asks for it to be stated.
const declares = (concurrency) =>
  concurrency !== null &&
  typeof concurrency === 'object' &&
  Boolean(concurrency.group) &&
  concurrency['cancel-in-progress'] !== undefined;

function movingRef(uses) {
  if (typeof uses !== 'string' || uses.startsWith('./') || uses.startsWith('docker://')) return null;
  const at = uses.lastIndexOf('@');
  return at > 0 && MOVING_REFS.has(uses.slice(at + 1)) ? uses : null;
}

function violations(file, workflow) {
  const found = [];
  const add = (job, rule, message) => found.push({ file, job, rule, message });
  const jobs = Object.entries(workflow.jobs ?? {});

  for (const [id, job] of jobs) {
    if (job['runs-on'] !== undefined && job['timeout-minutes'] === undefined) {
      add(id, 'timeout', 'set timeout-minutes');
    }
    const jobRef = movingRef(job.uses);
    if (jobRef) add(id, 'pin', `${jobRef} names a moving branch; use a release tag`);
    for (const step of job.steps ?? []) {
      const ref = movingRef(step.uses);
      if (ref) add(id, 'pin', `${ref} names a moving branch; use a release tag or a commit SHA`);
    }
  }

  // A job that calls a reusable workflow leaves concurrency to the callee. A caller group equal to the callee's
  // group cancels the caller, so that pair is a violation. Only a local callee is read, so a job that calls a
  // remote workflow needs the caller to declare its own concurrency.
  const localCallee = (job) => {
    try {
      return Bun.YAML.parse(readFileSync(job.uses.replace(/@[^@/]*$/, ''), 'utf8'));
    } catch {
      return null;
    }
  };
  const isLocal = (job) => typeof job.uses === 'string' && job.uses.startsWith('./');
  const delegates = (job) => isLocal(job) && declares(localCallee(job)?.concurrency);
  const groupsOf = (callee) =>
    [callee?.concurrency, ...Object.values(callee?.jobs ?? {}).map((calleeJob) => calleeJob.concurrency)]
      .map((concurrency) => concurrency?.group)
      .filter(Boolean);
  for (const [id, job] of jobs) {
    if (!isLocal(job)) continue;
    const calleeGroups = groupsOf(localCallee(job));
    if ([job.concurrency?.group, workflow.concurrency?.group].some((group) => group && calleeGroups.includes(group))) {
      add(id, 'concurrency', 'caller and called workflow share a concurrency group; the caller is cancelled');
    }
  }
  const onPullRequest = triggers(workflow).some((event) => PULL_REQUEST_EVENTS.includes(event));
  const covered =
    declares(workflow.concurrency) ||
    (jobs.length > 0 && jobs.every(([, job]) => declares(job.concurrency) || delegates(job)));
  if (onPullRequest && !covered) {
    add('(workflow)', 'concurrency', 'declare a concurrency group and state cancel-in-progress');
  }
  return found;
}

function workflowFiles(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .filter((name) => /\.ya?ml$/.test(name))
    .sort()
    .map((name) => join(path, name));
}

function checkPaths(paths) {
  return paths
    .flatMap(workflowFiles)
    .flatMap((file) => violations(file, Bun.YAML.parse(readFileSync(file, 'utf8')) ?? {}));
}

if (require.main === module) {
  const found = checkPaths(process.argv.length > 2 ? process.argv.slice(2) : [join('.github', 'workflows')]);
  for (const { file, job, rule, message } of found) console.log(`${file}: ${job}: ${rule}: ${message}`);
  console.error(`workflow baseline: ${found.length} violation(s)`);
  process.exit(found.length === 0 ? 0 : 1);
}

module.exports = { checkPaths, violations };
