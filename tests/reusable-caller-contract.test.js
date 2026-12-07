const { expect, test } = require('bun:test');
const { readFileSync } = require('fs');
const { ceilingOf } = require('../.github/scripts/permission-ceiling/ceiling.js');

const workflow = (name) => Bun.YAML.parse(readFileSync(`.github/workflows/${name}.yml`, 'utf8'));
const callers = [
  ['ai-review', 'scope', 'scope-classify'],
  ['dogfood-ci', 'ci-suite', 'suite-ci'],
];

const UNDECLARED_AT_PINNED_TAG = { 'suite-ci': ['OPENBAO_ADDR'] };

for (const [name, jobName, reusableName] of callers) {
  test(`${name} forwards the reusable workflow contract`, () => {
    const caller = workflow(name);
    const job = caller.jobs[jobName];
    const reusable = workflow(reusableName);
    const call = reusable.on.workflow_call;
    expect(job.uses).toBe(`JacobPEvans/.github-ai/.github/workflows/${reusableName}.yml@v2`);
    expect(job.permissions ?? caller.permissions).toEqual(ceilingOf(reusableName, reusable));
    expect(job.with?.runner_label).toBeUndefined();
    if (call.secrets) {
      // The tag a caller pins rejects a secret it does not declare.
      const declared = Object.keys(call.secrets).filter((secret) => !(UNDECLARED_AT_PINNED_TAG[reusableName] ?? []).includes(secret));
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

