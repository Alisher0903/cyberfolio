import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { scanLibrary } from './build-library.mjs';

test('indexes only PDFs, encodes URLs and preserves categories', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'portfolio-library-'));
  try {
    await mkdir(path.join(root, 'reports', 'Hack The Box'), { recursive: true });
    const pdf = path.join(root, 'reports', 'Hack The Box', 'Test #1.PDF');
    await writeFile(pdf, '%PDF-1.7\n');
    await writeFile(`${pdf}.json`, JSON.stringify({ title: 'Authored title' }));
    await writeFile(path.join(root, 'reports', 'Hack The Box', 'password.txt'), 'private');
    await symlink(pdf, path.join(root, 'reports', 'Hack The Box', 'linked.pdf'));
    await writeFile(path.join(root, 'reports', 'Hack The Box', 'hidden.pdf'), '%PDF-1.7');
    await writeFile(
      path.join(root, 'reports', 'Hack The Box', 'hidden.pdf.json'),
      '{"hidden":true}',
    );
    const result = await scanLibrary(root);
    assert.equal(result.length, 1);
    assert.equal(result[0].title, 'Authored title');
    assert.equal(result[0].category, 'Hack The Box');
    assert.equal(result[0].url, '/library/reports/Hack%20The%20Box/Test%20%231.PDF');
    await writeFile(pdf, 'not a pdf');
    await assert.rejects(scanLibrary(root), /Invalid PDF/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('rejects ambiguous current resumes', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'portfolio-library-'));
  try {
    await mkdir(path.join(root, 'resume'));
    await writeFile(path.join(root, 'resume', 'one.pdf'), '%PDF-1.7');
    await writeFile(path.join(root, 'resume', 'two.pdf'), '%PDF-1.7');
    await assert.rejects(scanLibrary(root), /one current resume/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
