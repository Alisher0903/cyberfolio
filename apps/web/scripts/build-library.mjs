import { readdir, readFile, stat, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export async function scanLibrary(root) {
  const documents = [];
  async function walk(directory, parts = []) {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
      const segments = [...parts, entry.name];
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await walk(filename, segments);
        continue;
      }
      if (!entry.isFile() || !/\.pdf$/i.test(entry.name)) continue;
      const [kind, category] = segments;
      if (!['reports', 'certificates', 'resume'].includes(kind)) continue;
      if (kind !== 'resume' && segments.length < 3) {
        throw new Error(`Place PDFs in a category folder: ${segments.join('/')}`);
      }
      const data = await readFile(filename);
      if (data.subarray(0, 5).toString() !== '%PDF-') {
        throw new Error(`Invalid PDF: ${segments.join('/')}`);
      }
      const metadataFile = `${filename}.json`;
      let metadata = {};
      try {
        metadata = JSON.parse(await readFile(metadataFile, 'utf8'));
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      if (metadata.hidden === true) continue;
      const title = metadata.title ?? entry.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
      if (typeof title !== 'string' || !title.trim()) throw new Error(`Invalid title: ${filename}`);
      documents.push({
        id: segments.join('/'),
        kind,
        category: kind === 'resume' ? 'Resume' : category,
        title: title.trim(),
        url: `/library/${segments.map(encodeURIComponent).join('/')}`,
        bytes: (await stat(filename)).size,
      });
    }
  }
  await walk(root);
  if (documents.filter((document) => document.kind === 'resume').length > 1) {
    throw new Error('Keep only one current resume PDF in library/resume.');
  }
  // Sort once at build time: Node and browser ICU versions can disagree on
  // collation, which would otherwise cause a React hydration mismatch.
  return documents.sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../public/library', import.meta.url));
  const output = fileURLToPath(new URL('../src/generated/library.json', import.meta.url));
  const documents = await scanLibrary(root);
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(documents, null, 2)}\n`);
  console.log(`Library: ${documents.length} validated PDFs indexed.`);
}
