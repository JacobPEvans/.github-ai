const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');

const action = Bun.YAML.parse(readFileSync('.github/actions/run-ai-agent/action.yml', 'utf8'));
const claude = action.runs.steps.find((step) => step.id === 'claude');

test('a Codex run without its result file falls back to Claude', () => {
  expect(claude.if).toContain(
    "steps.codex.outcome == 'success' && inputs.result_file != '' && hashFiles(inputs.result_file) == ''",
  );
});

test.each([
  ['cc-release-notes.yml', 'highlights', '.claude-release-notes.md'],
  ['cc-dep-review.yml', 'review', '.claude-dep-review.md'],
])('%s names the result file it uploads', (file, job, resultFile) => {
  const { steps } = Bun.YAML.parse(readFileSync(`.github/workflows/${file}`, 'utf8')).jobs[job];
  const agent = steps.find((step) => (step.uses || '').endsWith('/actions/run-ai-agent'));
  const upload = steps.find((step) => (step.uses || '').startsWith('actions/upload-artifact@'));

  expect(agent.with.result_file).toBe(resultFile);
  expect(upload.with.path).toContain(resultFile);
});
