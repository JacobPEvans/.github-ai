// Shared repository-token lifecycle for the initial and final repair steps.
const PROXY_VARIABLES = [
  'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy',
  'NODE_USE_ENV_PROXY', 'GLOBAL_AGENT_HTTP_PROXY', 'GLOBAL_AGENT_HTTPS_PROXY',
];

function assertDirect(env) {
  if (PROXY_VARIABLES.some((name) => env[name])) {
    throw new Error('Credential requests require a direct connection');
  }
}

function address(value) {
  if (typeof value !== 'string' || !/^https:\/\/[A-Za-z0-9.-]+(?::[0-9]+)?\/?$/.test(value)) {
    throw new Error('OpenBao address must be an HTTPS origin');
  }
  let url;
  try { url = new URL(value); } catch {
    throw new Error('OpenBao address must be an HTTPS origin');
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('OpenBao address must be an HTTPS origin');
  }
  return url.origin;
}

function assertTarget(target, canonical) {
  if (target !== canonical || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(target)) {
    throw new Error('OIDC target must equal the calling repository');
  }
}

function resolveRole(env = process.env) {
  assertDirect(env);
  assertTarget(env.TARGET, env.CANONICAL_REPOSITORY);
  if (!/^[1-9][0-9]*$/.test(env.REPOSITORY_ID ?? '')) {
    throw new Error('A numeric calling repository ID is required');
  }
  return { addr: address(env.ADDR || env.OPENBAO_ADDR), role: `openhands-write-repo-${env.REPOSITORY_ID}` };
}

function safeError(message, error) {
  const status = error?.status;
  return new Error(`${message}${Number.isInteger(status) && status >= 100 && status <= 599 ? ` (HTTP ${status})` : ''}`);
}

function requireOK(response) {
  if (!response.ok) throw Object.assign(new Error('Credential request failed'), { status: response.status });
}

async function verifyInstallation(github, target, repositoryId) {
  const { data, headers } = await github.rest.apps.listReposAccessibleToInstallation({
    per_page: 100, request: { redirect: 'error' },
  });
  if (headers.link || data.total_count !== 1 || data.repositories?.length !== 1 ||
      data.repositories[0].full_name !== target ||
      (repositoryId !== undefined && String(data.repositories[0].id) !== repositoryId)) {
    throw new Error('Installation repository scope mismatch');
  }
}

async function verifyApp({ github, env = process.env }) {
  assertDirect(env);
  try {
    await verifyInstallation(github, env.TARGET);
  } catch (error) {
    throw safeError('Scoped repository token verification failed', error);
  }
}

async function mint({ context, core, getOctokit, env = process.env, fetchImpl = globalThis.fetch }) {
  // Validate transport before sending any credential, including during cleanup.
  assertDirect(env);
  const origin = address(env.BAO_ADDR);
  if (!env.BAO_TOKEN) throw new Error('OpenBao login token is required');
  const request = {
    method: 'POST', redirect: 'error',
    headers: { 'X-Vault-Token': env.BAO_TOKEN, 'Content-Type': 'application/json' },
  };
  let token;
  try {
    const canonical = `${context.repo.owner}/${context.repo.repo}`;
    assertTarget(env.TARGET, canonical);
    if (!/^[1-9][0-9]*$/.test(env.REPOSITORY_ID ?? '')) throw new Error('Invalid repository ID');
    const permissions = { actions: 'read', checks: 'read', contents: 'write', metadata: 'read', pull_requests: 'write' };
    const response = await fetchImpl(`${origin}/v1/github/token`, {
      ...request,
      body: JSON.stringify({ org_name: context.repo.owner, repositories: context.repo.repo, permissions }),
    });
    requireOK(response);
    token = (await response.json()).data?.token;
    if (typeof token !== 'string' || !token.trim()) throw new Error('Missing installation token');
    core.setSecret(token);
    await verifyInstallation(getOctokit(token, { request: { redirect: 'error' } }), canonical, env.REPOSITORY_ID);
  } catch (error) {
    throw safeError('Scoped repository token mint or verification failed', error);
  } finally {
    try {
      requireOK(await fetchImpl(`${origin}/v1/auth/token/revoke-self`, request));
    } catch (error) {
      throw safeError('OpenBao login token revocation failed', error);
    }
  }
  // Publish only after verification and successful login-token cleanup.
  core.setOutput('GITHUB_TOKEN', token);
}

module.exports = { resolveRole, verifyApp, mint };
