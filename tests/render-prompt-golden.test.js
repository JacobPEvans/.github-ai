const { afterEach, expect, test } = require('bun:test');
const { createHash } = require('crypto');
const {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} = require('fs');
const { join } = require('path');
const { tmpdir } = require('os');

const catalogRoot = process.env.AI_LLM_PROMPTS_DIR || '.ai-llm-prompts';
const temporaryDirectories = [];

const prompts = {
  'ci-fix': '7e5808cc84b57077261f07f1508270c3ca210feb51fe35cc0ec974c6a399bce6',
  'conflict-fix': '883a3ae1b448a687ac8ea79b5662a51d36035a7b674a9efee5d29ba1fcddf8c0',
  'dep-review': '8feaf2a58124464049893bbe90d659321c5ce59dc6e0aaafdc3ab823976e7d64',
  'issue-resolver': '7fc9ca6e74d471ccedb710bb3fc2dfe6fcd47d44890e0f962f87441b807dc54c',
  'post-merge-docs-review': '28b1d70e8f0ec0b2e64dcbfa6d5410bf50f67acf7fa2c32cf6c417d844e759af',
  'post-merge-tests': 'ad6f784cb564feb385e8adf2bdae7f0b046a527897ec4f205ea58d645fb11aab',
  'pr-review-responder': '374a7361e136fb2ff31546cfce8cb829f346042460d10c00bcd7f9d657aa7f4c',
  'release-notes': 'd6cc1b32304e8dfdc191931177d2ea043f65c69f96bda27119d4ef5658b919ab',
  'issue-triage': '4cc1472a88e0320c15688584ddbb96d50f1d9e5c9da57adcbba3bbe17aaf5187',
};

function promptBody(markdown) {
  const closing = markdown.indexOf('\n---\n', 4);
  if (!markdown.startsWith('---\n') || closing === -1) {
    throw new Error('prompt is missing OKF frontmatter');
  }
  return markdown.slice(closing + 5);
}

afterEach(() => {
  while (temporaryDirectories.length > 0) {
    rmSync(temporaryDirectories.pop(), { recursive: true, force: true });
  }
});

for (const [name, expectedHash] of Object.entries(prompts)) {
  test(`catalog prompt body matches the ${name} golden`, () => {
    const path = join(
      catalogRoot,
      'automation',
      `ai-workflows-${name}.md`,
    );
    const body = promptBody(readFileSync(path, 'utf8'));
    const actualHash = createHash('sha256').update(body).digest('hex');
    expect(actualHash).toBe(expectedHash);
  });
}

test('renderer strips OKF frontmatter before substituting variables', () => {
  const directory = mkdtempSync(join(tmpdir(), 'render-prompt-'));
  temporaryDirectories.push(directory);
  const prompt = join(directory, 'prompt.md');
  const output = join(directory, 'github-output');
  writeFileSync(
    prompt,
    '---\ntype: LLM Prompt\ntitle: Test\n---\nHello ${NAME}\n',
  );

  const result = Bun.spawnSync(
    ['bash', '.github/scripts/render-prompt.sh', prompt, 'NAME'],
    {
      env: {
        ...process.env,
        GITHUB_OUTPUT: output,
        NAME: 'world',
      },
    },
  );

  expect(result.exitCode).toBe(0);
  const rendered = readFileSync(output, 'utf8');
  expect(rendered).toContain('Hello world');
  expect(rendered).not.toContain('type: LLM Prompt');
});
