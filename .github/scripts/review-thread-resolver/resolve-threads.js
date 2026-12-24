// Resolves review threads left by bot reviewers when the thread is outdated
// or the bot reported a failed review run. A thread containing even one
// non-bot comment is never touched, so substantive human discussion always
// survives. Runs for one PR (event / dispatch).
//
// resolveReviewThread needs a token with contents read-write. A refused thread
// gives a warning, and the run goes on.

const THREAD_QUERY = `
  query ($owner: String!, $repo: String!, $number: Int!, $cursor: String) {
    repository(owner: $owner, name: $repo) {
      pullRequest(number: $number) {
        reviewThreads(first: 100, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id
            isResolved
            isOutdated
            path
            comments(first: 100) {
              pageInfo { hasNextPage }
              nodes { body author { login __typename } }
            }
          }
        }
      }
    }
  }
`;

const RESOLVE_MUTATION = `
  mutation ($threadId: ID!) {
    resolveReviewThread(input: { threadId: $threadId }) { thread { id } }
  }
`;

const DEFAULT_BOT_REVIEWERS = 'gemini-code-assist,copilot-pull-request-reviewer';
const DEFAULT_FAILURE_PATTERNS =
  'startup[_ ]?failure|encountered an error|unable to (process|generate|review)|try again by commenting';

function parseConfig(env) {
  const csv = (value) => (value || '').split(',').map((s) => s.trim()).filter(Boolean);
  return {
    botReviewers: csv(env.BOT_REVIEWERS || DEFAULT_BOT_REVIEWERS),
    resolveOutdated: (env.RESOLVE_OUTDATED || 'true') === 'true',
    resolveBotFailures: (env.RESOLVE_BOT_FAILURES || 'true') === 'true',
    failureRegex: new RegExp(env.FAILURE_PATTERNS || DEFAULT_FAILURE_PATTERNS, 'i'),
    prNumber: env.PR_NUMBER ? Number(env.PR_NUMBER) : null,
  };
}

// Returns a resolution reason ('outdated' | 'bot-failure') or null.
function decideThread(thread, config) {
  const comments = (thread.comments && thread.comments.nodes) || [];
  if (comments.length === 0) return null;
  // A truncated comment list could hide a human reply — leave the thread alone.
  if (thread.comments.pageInfo && thread.comments.pageInfo.hasNextPage) return null;
  const fromAllowedBot = (comment) =>
    comment.author &&
    comment.author.__typename === 'Bot' &&
    config.botReviewers.includes(comment.author.login.replace(/\[bot\]$/, ''));
  if (!comments.every(fromAllowedBot)) return null;
  if (config.resolveBotFailures && comments.some((c) => config.failureRegex.test(c.body || ''))) {
    return 'bot-failure';
  }
  if (config.resolveOutdated && thread.isOutdated) return 'outdated';
  return null;
}

async function fetchThreads(github, owner, repo, number) {
  const threads = [];
  let cursor = null;
  do {
    const result = await github.graphql(THREAD_QUERY, { owner, repo, number, cursor });
    const connection = result.repository.pullRequest.reviewThreads;
    threads.push(...connection.nodes);
    cursor = connection.pageInfo.hasNextPage ? connection.pageInfo.endCursor : null;
  } while (cursor);
  return threads;
}

module.exports = async ({ github, context, core }) => {
  const config = parseConfig(process.env);
  const { owner, repo } = context.repo;
  const number =
    config.prNumber || (context.payload.pull_request && context.payload.pull_request.number);
  if (!number) {
    core.info('No PR number — nothing to do');
    core.setOutput('resolved_count', '0');
    return;
  }

  let threads = [];
  try {
    threads = await fetchThreads(github, owner, repo, number);
  } catch (error) {
    core.warning(`Could not fetch review threads for ${owner}/${repo}#${number}: ${error.message}`);
  }

  let resolved = 0;
  for (const thread of threads) {
    if (thread.isResolved) continue;
    const reason = decideThread(thread, config);
    if (!reason) continue;
    try {
      await github.graphql(RESOLVE_MUTATION, { threadId: thread.id });
      resolved += 1;
      core.info(`Resolved ${reason} thread on ${owner}/${repo}#${number} (${thread.path})`);
    } catch (error) {
      core.warning(
        `Could not resolve thread on ${owner}/${repo}#${number} (${thread.path}): ` +
          `${error.message} — resolveReviewThread needs contents read-write`
      );
    }
  }
  core.setOutput('resolved_count', String(resolved));
  core.info(`Resolved ${resolved} thread(s) on ${owner}/${repo}#${number}`);
};

module.exports.parseConfig = parseConfig;
module.exports.decideThread = decideThread;
