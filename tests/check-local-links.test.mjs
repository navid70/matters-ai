import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { validateLocalLinks } from '../scripts/check-local-links.mjs';

async function withFixture(run) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'matters-ai-links-'));
  try {
    await run(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test('accepts existing relative targets and ignores external URLs', async () => {
  await withFixture(async root => {
    await mkdir(path.join(root, 'docs'));
    await writeFile(path.join(root, 'README.md'), '[Guide](docs/guide.md) and [site](https://example.com)');
    await writeFile(path.join(root, 'docs/guide.md'), '# Guide');
    assert.deepEqual(await validateLocalLinks(root), []);
  });
});

test('reports missing relative targets with source file and line', async () => {
  await withFixture(async root => {
    await writeFile(path.join(root, 'README.md'), '# Home\n\n[Missing](docs/missing.md)');
    const errors = await validateLocalLinks(root);
    assert.equal(errors.length, 1);
    assert.equal(errors[0].file, 'README.md');
    assert.equal(errors[0].line, 3);
    assert.equal(errors[0].target, 'docs/missing.md');
  });
});

test('ignores link-like text inside fenced code blocks', async () => {
  await withFixture(async root => {
    await writeFile(path.join(root, 'README.md'), '```md\n[not a real link](missing.md)\n```\n[real](present.md)');
    await writeFile(path.join(root, 'present.md'), '# Present');
    assert.deepEqual(await validateLocalLinks(root), []);
  });
});
