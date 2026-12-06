const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');
const { join } = require('path');

const workflow = (name) => Bun.YAML.parse(readFileSync(join('.github', 'workflows', name), 'utf8'));
const ciFix = workflow('cc-ci-fix.yml');
const oidc = workflow('cc-ci-fix-oidc.yml');

test('cc-ci-fix.yml control jobs use hosted runners while fix uses runner_label', () => {
  for (const id of [
    'should-fix',
    'check-daily-limit',
    'post-attempt-comment',
    'get-failure-details',
    'publish',
    'notify-failure',
  ]) {
    expect(ciFix.jobs[id]['runs-on']).toBe('ubuntu-24.04');
  }
  expect(ciFix.jobs.fix['runs-on']).toContain('inputs.runner_label');
});

test('cc-ci-fix-oidc.yml control jobs use hosted runners while fix and publish use runner_label', () => {
  for (const id of ['should-fix', 'notify-failure']) {
    expect(oidc.jobs[id]['runs-on']).toBe('ubuntu-24.04');
  }
  for (const id of ['fix', 'publish']) {
    expect(oidc.jobs[id]['runs-on']).toContain('inputs.runner_label');
  }
});
