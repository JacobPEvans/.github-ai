const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');
const { ceilingOf } = require('../.github/scripts/permission-ceiling/ceiling.js');

const workflow = (name) => Bun.YAML.parse(readFileSync(`.github/workflows/${name}.yml`, 'utf8'));
const callers = [
  ['ai-review', 'scope', 'scope-classify'],
  ['dogfood-ci', 'ci-suite', 'suite-ci'],
];

for (const [name, jobName, reusableName] of callers) {
  test(`${name} forwards the reusable workflow contract`, () => {
    const caller = workflow(name);
    const job = caller.jobs[jobName];
    const reusable = workflow(reusableName);
    const call = reusable.on.workflow_call;
    const [path, tag] = job.uses.split('@');
    expect(path).toBe(`JacobPEvans/.github-ai/.github/workflows/${reusableName}.yml`);
    expect(tag).toMatch(/^v\d+$/);
    expect(job.permissions ?? caller.permissions).toEqual(ceilingOf(reusableName, reusable));
    expect(job.with?.runner_label).toBeUndefined();
    if (call.secrets) {
      // Declared for older callers only; no job reads it.
      const declared = Object.keys(call.secrets).filter((name) => name !== 'GH_APP_CLAUDE_BOT_PRIVATE_KEY');
      expect(Object.keys(job.secrets).sort()).toEqual(declared.sort());
      for (const secret of declared) {
        expect(job.secrets[secret]).toBe('$' + '{{ secrets.' + secret + ' }}');
      }
    } else {
      expect(job.secrets).toBe('inherit');
      expect(readFileSync(`.github/workflows/${reusableName}.yml`, 'utf8')).toContain('secrets.LLM_ROUTER_API_KEY');
    }
  });
}

test('dogfood-pr-review-responder grants the permission ceiling of the local responder workflow', () => {
  const caller = workflow('dogfood-pr-review-responder');
  const job = caller.jobs.respond;
  expect(job.uses).toBe('./.github/workflows/cc-pr-review-responder.yml');
  expect(caller.permissions).toEqual(ceilingOf('cc-pr-review-responder', workflow('cc-pr-review-responder')));
  expect(caller.permissions).toEqual({ contents: 'read', 'id-token': 'write' });
  expect(job.secrets).toEqual({
    LLM_ROUTER_BASE_URL: '${{ secrets.LLM_ROUTER_BASE_URL }}',
    LLM_ROUTER_API_KEY: '${{ secrets.LLM_ROUTER_API_KEY }}',
    OPENBAO_ADDR: '${{ secrets.OPENBAO_ADDR }}',
  });
});
