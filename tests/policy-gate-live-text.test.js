const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');
const { join } = require('path');

// A rerun replays the original event payload, so a pull request body edited after the first run is invisible
// to a rubric that reads the payload. The review action reads the live text through the API instead.
const action = Bun.YAML.parse(readFileSync(join('.github', 'actions', 'policy-gate-review', 'action.yml'), 'utf8'));
const steps = action.runs.steps;
const indexOf = (name) => steps.findIndex((step) => step.name === name);

test('the live pull request text is read before the verdict is requested', () => {
  const read = indexOf('Read the live pull request text');
  const request = indexOf('Request the rubric verdict');
  expect(read).toBeGreaterThanOrEqual(0);
  expect(read).toBeLessThan(request);
  expect(steps[read].run).toContain('gh api "$PR_API_URL"');
});

test('the verdict request takes the pull request text from the live read, not the event payload', () => {
  const request = steps[indexOf('Request the rubric verdict')];
  expect(request.with['pr-title']).toBe('${{ steps.pr.outputs.title }}');
  expect(request.with['pr-body']).toBe('${{ steps.pr.outputs.body }}');
});
