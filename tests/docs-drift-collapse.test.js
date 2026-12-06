const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');

const drift = Bun.YAML.parse(readFileSync('.github/workflows/docs-drift.yml', 'utf8'));

test('docs-drift collapses runs per repository and branch without cancelling', () => {
  expect(drift.concurrency.group).toBe('docs-drift-${{ github.repository }}-${{ github.ref }}');
  expect(drift.concurrency['cancel-in-progress']).toBe(false);
});
