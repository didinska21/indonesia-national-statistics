// Assemble the frozen STATISTIKA site using only Node's standard library and the kit dossier library.
import { cp, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const screenshotNames = [
  '01-cover-dashboard.png',
  '02-economy.png',
  '03-regions.png',
  '04-phone.png',
];

async function assembleSite() {
  const screenshots = await readdir(join(repository, 'screenshots'));
  if (screenshots.length !== screenshotNames.length || screenshotNames.some(name => !screenshots.includes(name))) {
    throw new Error('The four named STATISTIKA browser captures must be present.');
  }
  for (const name of screenshotNames) {
    const info = await stat(join(repository, 'screenshots', name));
    if (!info.isFile() || info.size > 256 * 1024) throw new Error(`Screenshot exceeds the file limit: ${name}`);
  }
  await mkdir(destination, { recursive: true });
  await cp(join(repository, 'app'), join(destination, 'app'), { recursive: true });
  await cp(join(repository, 'screenshots'), join(destination, 'screenshots'), { recursive: true });
  const dossier = buildDossier(destination, {
    app_max_files: 993,
    app_max_bytes: 16 * 1024 * 1024,
    text_max_bytes: 160 * 1024,
    screenshots: { max: 4, max_bytes: 256 * 1024 },
  });
  if (Buffer.byteLength(dossier) > 1.5 * 1024 * 1024) throw new Error('Dossier exceeds 1.5 MiB.');
  await writeFile(join(destination, 'dossier.json'), dossier);
  console.log('STATISTIKA: app, four browser captures, and dossier.json assembled.');
}

await assembleSite();
