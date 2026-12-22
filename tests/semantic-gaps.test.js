const { expect, test } = require('bun:test');
const { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

const script = (name) => join(process.cwd(), '.github', 'scripts', 'policy-gate', name);
const TITLE = 'feat(role): add a thing';
const BODY = 'Pins the role\nto `v1.0.0`.\n\nKeeps the old default.';
const gap = (extra) => ({ check: 'omitted_behavior', file: 'a.yml', diff_line: '+x', description_says: '', change: 'Adds x.', stands: true, ...extra });
const answer = (number, extra) => ({ number, evidence: '+x', reading: 'The diff pins v1.1.1.', in_diff: true, body: '', verdict: 'unmentioned', line: 'Adds x to the role.', ...extra });

function inDir(run) {
  const dir = mkdtempSync(join(tmpdir(), 'semantic-gaps-'));
  try {
    return run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function gaps(mode, list, proof) {
  return inDir((dir) => {
    writeFileSync(join(dir, 'gaps.json'), JSON.stringify({ gaps: list, summary: '' }));
    writeFileSync(join(dir, 'proof.json'), JSON.stringify({ items: proof ?? [] }));
    const env = { PATH: process.env.PATH, GAPS_FILE: join(dir, 'gaps.json'), PR_TITLE: TITLE, PR_BODY: BODY, ...(proof && { PROOF_FILE: join(dir, 'proof.json') }) };
    const result = Bun.spawnSync(['bash', script('semantic-gaps.sh'), mode], { env });
    return { code: result.exitCode, out: result.stdout.toString() };
  });
}
const results = (list, proof) => JSON.parse(gaps('verdict', list, proof).out).findings.map(({ result }) => result);

test('the proof sees a contradiction only as the sentence of the description', () => {
  const list = [
    gap({ check: 'claim_mismatch', description_says: 'Pins the role to v1.0.0.', change: 'Pins v1.1.1, not v1.0.0.' }),
    gap({ change: 'Adds\n  y.', file: 'b.yml' }),
    gap({ stands: false }),
  ];
  expect(gaps('items', list).out).toBe('1. sentence: Pins the role to v1.0.0.\n2. change in b.yml: Adds y.\n');
});

test('a sentence that is not in the description is checked as a change', () => {
  expect(gaps('items', [gap({ check: 'claim_mismatch', description_says: 'Never said.' })]).out).toBe('1. change in a.yml: Adds x.\n');
});

test('only a proven gap fails its check', () => {
  const wrong = gap({ check: 'claim_mismatch', description_says: 'Keeps the old default.' });
  expect(results([], undefined)).toEqual(['pass', 'pass']);
  expect(results([wrong], [answer(1, { verdict: 'wrong', in_diff: false })])).toEqual(['fail', 'pass']);
  expect(results([wrong], [answer(1, { verdict: 'right' })])).toEqual(['pass', 'pass']);
  expect(results([gap()], [answer(1)])).toEqual(['pass', 'fail']);
  expect(results([gap()], [answer(1, { verdict: 'covered' })])).toEqual(['pass', 'pass']);
  expect(results([gap()], [answer(1, { in_diff: false })])).toEqual(['pass', 'pass']);
});

test('an omission whose own sentence is wrong is a contradiction', () => {
  const list = [gap({ description_says: 'Keeps the old default.' })];
  expect(results(list, [answer(1, { verdict: 'covered' }), answer(2, { verdict: 'wrong' })])).toEqual(['fail', 'pass']);
});

test('an item without an answer gives no verdict', () => {
  expect(gaps('verdict', [gap(), gap({ file: 'b.yml' })], [answer(1)]).code).not.toBe(0);
});

test('a line cannot mention, close or hide anything', () => {
  const { out } = gaps('lines', [gap()], [answer(1, { line: 'Calls @team, closes #4 <!-- x' })]);
  expect(out).toBe('- `a.yml`: Calls @<!-- -->team, closes #<!-- -->4 &lt;!-- x\n');
});

// Runs complete-description.sh against a stub gh that answers with `body` and keeps what is written.
function complete({ body = 'Own text.', lines = '- `a.yml`: Adds x.\n', claim = 'pass', refuse = false }) {
  return inDir((dir) => {
    writeFileSync(join(dir, 'gh'), `#!/bin/sh\nif [ "$2" = -X ]; then ${refuse ? 'exit 1' : `cp "$6" '${dir}/written.json'`}; else cat '${dir}/pr.json'; fi\n`);
    chmodSync(join(dir, 'gh'), 0o755);
    writeFileSync(join(dir, 'pr.json'), JSON.stringify({ body }));
    writeFileSync(join(dir, 'written.json'), '{}');
    writeFileSync(join(dir, 'lines.md'), lines);
    const finding = (check, result) => ({ check, result, file: '', line: 0, detail: '' });
    writeFileSync(join(dir, 'verdict.json'), JSON.stringify({ summary: '', findings: [finding('claim_mismatch', claim), finding('omitted_behavior', lines ? 'fail' : 'pass')] }));
    const env = { PATH: `${dir}:${process.env.PATH}`, TMPDIR: dir, LINES_FILE: join(dir, 'lines.md'), RESPONSE_FILE: join(dir, 'verdict.json'), PR_API_URL: 'https://api.example.test/pulls/1' };
    const result = Bun.spawnSync(['bash', script('complete-description.sh')], { env });
    expect(result.exitCode, result.stderr.toString()).toBe(0);
    const { findings } = JSON.parse(readFileSync(join(dir, 'verdict.json'), 'utf8'));
    return { body: JSON.parse(readFileSync(join(dir, 'written.json'), 'utf8')).body, results: findings.map((entry) => entry.result) };
  });
}

test('missing lines go into the description once and the check passes', () => {
  const first = complete({});
  expect(first.results).toEqual(['pass', 'pass']);
  expect(first.body).toStartWith('Own text.\n\n<!-- semantic-review:added -->\n## Also in this change\n');
  expect(first.body).toEndWith('- `a.yml`: Adds x.\n<!-- /semantic-review:added -->');
  const second = complete({ body: first.body, lines: '- `b.yml`: Adds y.\n' });
  expect(second.body.match(/semantic-review:added/g)).toHaveLength(2);
  expect(second.body).not.toContain('a.yml');
  expect(complete({ body: first.body, lines: '' }).body).toBe('Own text.');
});

test('a contradiction, more than ten lines or a refused edit keeps the verdict', () => {
  expect(complete({ claim: 'fail' })).toEqual({ body: undefined, results: ['fail', 'fail'] });
  expect(complete({ lines: '- `a.yml`: Adds x.\n'.repeat(11) })).toEqual({ body: undefined, results: ['pass', 'fail'] });
  expect(complete({ refuse: true }).results).toEqual(['pass', 'fail']);
});
