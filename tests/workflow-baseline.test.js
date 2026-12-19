const { expect, test } = require('bun:test');
const { join } = require('path');
const { checkPaths } = require('../.github/scripts/workflow-baseline/baseline.js');

// The baseline lint fails a workflow that breaks a rule, passes one that meets them, and holds for this
// repository's own workflows. Consumers run it through workflow-baseline.yml.
const fixtures = join('tests', 'fixtures', 'workflow-baseline');
const rulesIn = (path) => checkPaths([path]).map(({ job, rule }) => `${job}:${rule}`).sort();

test('the bad fixture breaks every rule', () => {
  expect(rulesIn(join(fixtures, 'bad.yml'))).toEqual([
    '(workflow):concurrency',
    'build:pin',
    'build:timeout',
    'call:pin',
  ]);
});

test('a concurrency block with no group does not count', () => {
  expect(rulesIn(join(fixtures, 'no-group.yml'))).toEqual(['(workflow):concurrency']);
});

test('a caller that shares its concurrency group with the called workflow breaks the rule', () => {
  expect(rulesIn(join(fixtures, 'shared-group.yml'))).toEqual(['call:concurrency']);
});

test('a job that calls a remote workflow does not satisfy the caller concurrency rule', () => {
  expect(rulesIn(join(fixtures, 'remote-callee.yml'))).toEqual(['(workflow):concurrency']);
});

test('a caller group equal to a job group of the called workflow breaks the rule', () => {
  expect(rulesIn(join(fixtures, 'job-group-clash.yml'))).toEqual(['call:concurrency']);
});

test('a job group does not hide a workflow group that equals the called workflow group', () => {
  expect(rulesIn(join(fixtures, 'masked-group.yml'))).toEqual(['call:concurrency']);
});

test('a pull request review workflow is held to the concurrency rule', () => {
  expect(rulesIn(join(fixtures, 'review-event.yml'))).toEqual(['(workflow):concurrency']);
});

test('the good fixture breaks none', () => {
  expect(rulesIn(join(fixtures, 'good.yml'))).toEqual([]);
});

test('this repository workflows meet the baseline', () => {
  expect(checkPaths([join('.github', 'workflows')])).toEqual([]);
});
