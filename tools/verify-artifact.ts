// Independent, local verification of an assembled output. Does not invoke the kit CLI.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, lstat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { buildDossier, readAppTree } from '../vendor/makefun-frontend.ts';

const output = resolve(process.argv[2] || '.verification/out1');
const limits = { app_max_files: 993, app_max_bytes: 16777216, text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 } };
const tree = readAppTree(join(output, 'app'), { app_max_files: 993, app_max_bytes: 16777216 });
const dossierBytes = await readFile(join(output, 'dossier.json'));
assert.ok(dossierBytes.length <= 1572864, 'dossier ≤ 1.5 MiB');
const dossier = JSON.parse(dossierBytes.toString('utf8'));
assert.ok(dossier && typeof dossier === 'object', 'dossier parses as an object');
assert.ok(dossierBytes.equals(Buffer.from(buildDossier(output, limits))), 'dossier matches the unchanged kit library');
assert.deepEqual((await readdir(output)).sort(), ['app', 'dossier.json', 'screenshots'], 'output contains only the deliverable');
const loadBlock = dossier.text.split('## Sources')[0];
assert.ok(!loadBlock.includes('not in app/:'), 'all static file references resolve locally');
const loadSummary = loadBlock.split('\n').find(line => line.startsWith('Totals:'));

const screenshots = [];
const names = (await readdir(join(output, 'screenshots'))).sort();
assert.equal(names.length, 4, 'exactly four screenshots');
for (const name of names) {
  const path = join(output, 'screenshots', name);
  const info = await lstat(path);
  assert.ok(info.isFile() && !info.isSymbolicLink());
  assert.ok(/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name));
  const bytes = await readFile(path);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'complete PNG signature');
  assert.equal(bytes.subarray(12, 16).toString(), 'IHDR');
  assert.ok(bytes.subarray(-12).includes(Buffer.from('IEND')), 'PNG includes final chunk');
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  assert.ok(Math.min(width, height) >= 360 && Math.max(width, height) <= 1280, `${name} dimensions`);
  assert.ok(bytes.length <= 262144, `${name} byte limit`);
  screenshots.push({ name, width, height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
}

let entries = 0, bytes = 0;
const externalUrls = [];
async function inspect(directory, prefix = '') {
  for (const name of await readdir(directory)) {
    const filename = join(directory, name), info = await lstat(filename), relative = prefix + name;
    entries++;
    assert.ok(Buffer.byteLength(relative) <= 1000, 'path ≤ 1000 bytes');
    assert.ok(!info.isSymbolicLink(), 'no symbolic links');
    if (info.isDirectory()) await inspect(filename, relative + '/');
    else {
      assert.ok(info.isFile(), 'only regular files');
      const content = await readFile(filename);
      bytes += content.length;
      if (/\.(html|js|mjs|css|json|svg)$/.test(name) && /https?:\/\/|wss?:\/\//i.test(content.toString('utf8'))) externalUrls.push(relative);
    }
  }
}
await inspect(join(output, 'app'));
assert.ok(entries <= 993 && bytes <= 16777216, 'app within entry and size limits');
assert.deepEqual(externalUrls, [], 'app has no external URLs');
assert.ok(tree, 'kit app inventory accepts the application');
console.log(JSON.stringify({ output, app: { entries, bytes, loadSummary }, dossier: { bytes: dossierBytes.length, sha256: createHash('sha256').update(dossierBytes).digest('hex'), matchesLibrary: true, parses: true }, screenshots, externalUrls }, null, 2));
