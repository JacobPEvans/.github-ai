const { expect, test } = require('bun:test');
const { chmodSync, mkdtempSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

// review-state.sh prints the state of the newest submitted review by the reviewer on the head commit, or NONE.
// A stub `gh` applies the script's jq filter to a fixture of the reviews endpoint response, or to a fixture of the
// line comments of one review.
const HEAD = 'a'.repeat(40);
const OLD = 'b'.repeat(40);
const REVIEWER = 'github-actions[bot]';
const review = (login, commit, state, text = 'No findings.') => ({
  id: 1,
  user: { login },
  commit_id: commit,
  state,
  body: text,
});

const stubDir = mkdtempSync(join(tmpdir(), 'review-state-'));
const stub = join(stubDir, 'gh');
writeFileSync(
  stub,
  '#!/usr/bin/env bash\naddress=$2\nwhile [ $# -gt 0 ]; do [ "$1" = --jq ] && { filter=$2; break; }; shift; done\ncase "$address" in *"/comments"*) jq -r "$filter" "$COMMENTS_FIXTURE" ;; *) jq -r "$filter" "$REVIEWS_FIXTURE" ;; esac\n',
);
chmodSync(stub, 0o755);

const stateFor = (reviews, comments = 0) => {
  const dir = mkdtempSync(join(tmpdir(), 'reviews-'));
  const reviewsFixture = join(dir, 'reviews.json');
  const commentsFixture = join(dir, 'comments.json');
  writeFileSync(reviewsFixture, JSON.stringify(reviews));
  writeFileSync(commentsFixture, JSON.stringify(Array(comments).fill({})));
  const result = Bun.spawnSync(['bash', '.github/scripts/openhands/review-state.sh'], {
    env: {
      PATH: `${stubDir}:${process.env.PATH}`,
      GH_TOKEN: 'token',
      REPOSITORY: 'owner/repo',
      PR_NUMBER: '1',
      HEAD_SHA: HEAD,
      REVIEWER,
      REVIEWS_FIXTURE: reviewsFixture,
      COMMENTS_FIXTURE: commentsFixture,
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

test.each([
  ['No findings.\n\nDocs impact: none', 0, 'COMMENTED', 'COMMENTED'],
  ['🟠 Important: a.py:3 is wrong', 0, 'COMMENTED', 'NONE'],
  ['`a.py:3` reads a file that does not exist', 0, 'COMMENTED', 'NONE'],
  ['Docs impact: none', 2, 'COMMENTED', 'COMMENTED'],
  ['🟠 one\n🟡 two\n🟡 three', 1, 'COMMENTED', 'NONE'],
  ['🔴 1, 🟠 1', 2, 'CHANGES_REQUESTED', 'CHANGES_REQUESTED'],
  ['🔴 Critical: a.py:3', 0, 'CHANGES_REQUESTED', 'NONE'],
  ['🔴 Critical: a.py:3', 0, 'DISMISSED', 'DISMISSED'],
  ['', 0, 'COMMENTED', 'NONE'],
  ['🟠 Important: a.py:3 is wrong', 0, 'APPROVED', 'NONE'],
  ['🔴 0, 🟠 1, 🟡 0', 1, 'COMMENTED', 'COMMENTED'],
])('a review with the text %j and %i line comments submitted as %s is %s', (text, comments, state, expected) => {
  expect(stateFor([review(REVIEWER, HEAD, state, text)], comments)).toBe(expected);
});
