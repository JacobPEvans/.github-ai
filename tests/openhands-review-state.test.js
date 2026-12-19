const { expect, test } = require('bun:test');
const { chmodSync, mkdtempSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

// review-state.sh prints the state of the newest submitted review by the reviewer on the head commit, or NONE.
// A stub `gh` applies the script's jq filter to a fixture of the reviews endpoint response.
const HEAD = 'a'.repeat(40);
const OLD = 'b'.repeat(40);
const REVIEWER = 'github-actions[bot]';
const review = (login, commit, state) => ({ user: { login }, commit_id: commit, state });

const stubDir = mkdtempSync(join(tmpdir(), 'review-state-'));
const stub = join(stubDir, 'gh');
writeFileSync(
  stub,
  '#!/usr/bin/env bash\nwhile [ $# -gt 0 ]; do [ "$1" = --jq ] && { filter=$2; break; }; shift; done\njq -r "$filter" "$REVIEWS_FIXTURE"\n',
);
chmodSync(stub, 0o755);

const stateFor = (reviews) => {
  const fixture = join(mkdtempSync(join(tmpdir(), 'reviews-')), 'reviews.json');
  writeFileSync(fixture, JSON.stringify(reviews));
  const result = Bun.spawnSync(['bash', '.github/scripts/openhands/review-state.sh'], {
    env: {
      PATH: `${stubDir}:${process.env.PATH}`,
      GH_TOKEN: 'token',
      REPOSITORY: 'owner/repo',
      PR_NUMBER: '1',
      HEAD_SHA: HEAD,
      REVIEWER,
      REVIEWS_FIXTURE: fixture,
    },
  });
  expect(result.exitCode).toBe(0);
  return result.stdout.toString().trim();
};

test('a pull request with no review is NONE', () => {
  expect(stateFor([])).toBe('NONE');
});

test('a review on an older commit is NONE', () => {
  expect(stateFor([review(REVIEWER, OLD, 'COMMENTED')])).toBe('NONE');
});

test('a review by another user is NONE', () => {
  expect(stateFor([review('someone', HEAD, 'APPROVED')])).toBe('NONE');
});

test('a pending review is NONE', () => {
  expect(stateFor([review(REVIEWER, HEAD, 'PENDING')])).toBe('NONE');
});

test('the newest submitted review on the head commit decides', () => {
  const reviews = [review(REVIEWER, HEAD, 'CHANGES_REQUESTED'), review(REVIEWER, HEAD, 'COMMENTED')];
  expect(stateFor(reviews)).toBe('COMMENTED');
});
