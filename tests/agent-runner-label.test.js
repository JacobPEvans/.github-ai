const { expect, test } = require('bun:test');
const { readFileSync, readdirSync } = require('fs');

const dir = '.github/workflows';
const agentJobs = readdirSync(dir)
  .filter((file) => file.endsWith('.yml'))
  .flatMap((file) => {
    const workflow = Bun.YAML.parse(readFileSync(`${dir}/${file}`, 'utf8'));
    return Object.entries(workflow.jobs || {})
      .filter(([, job]) => (job.steps || []).some((step) => (step.uses || '').endsWith('/actions/run-ai-agent')))
      .map(([name, job]) => ({ id: `${file}:${name}`, runsOn: String(job['runs-on']) }));
  });

test('every job that runs the agent action is found', () => {
  expect(agentJobs.length).toBe(14);
});

test.each(agentJobs.map((job) => [job.id, job.runsOn]))(
  '%s follows its runner label policy',
  (id, runsOn) => {
    if (id === 'openhands-pr-fix-scoped.yml:openhands-pr-fix') {
      expect(runsOn).toBe('${{ inputs.runner_label }}');
      return;
    }
    expect(runsOn).toMatch(/startsWith\(inputs\.(review_)?runner_label[^,]*, 'ubuntu-'\)/);
    expect(runsOn).toContain("|| 'review'");
    expect(runsOn).not.toContain('self-hosted');
  },
);
