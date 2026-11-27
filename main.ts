// Assemble the frozen STATISTIKA site using only Node's standard library and the kit dossier library.
import { cp, mkdir, readdir, lstat, readFile, writeFile } from 'node:fs/promises';
import { resolve, join, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, readAppTree } from './vendor/makefun-frontend.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = {
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000,
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
};
const screenshotNames = [
  '01-cover-dashboard.png',
  '02-economy.png',
  '03-regions.png',
  '04-phone.png',
];

function isInside(parent: string, candidate: string) {
  const path = relative(parent, candidate);
  return path === '' || (path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path));
}

function validateOutputLocation() {
  // A fresh directory below .verification/ is fine; input trees and repository ancestors are not.
  if (isInside(destination, repository) || ['app', 'screenshots', 'vendor', '.git'].some(name => isInside(join(repository, name), destination))) {
    throw new Error('Choose an output directory that does not overlap the repository inputs.');
  }
}

async function validateScreenshots() {
  const directory = join(repository, 'screenshots');
  const directoryInfo = await lstat(directory);
  if (!directoryInfo.isDirectory() || directoryInfo.isSymbolicLink()) throw new Error('screenshots/ must be a regular directory.');
  const screenshots = await readdir(directory);
  if (screenshots.length !== screenshotNames.length || screenshotNames.some(name => !screenshots.includes(name))) {
    throw new Error('The four named STATISTIKA browser captures must be present.');
  }
  for (const name of screenshotNames) {
    const filename = join(directory, name), info = await lstat(filename);
    if (!info.isFile() || info.isSymbolicLink() || info.size > caps.screenshots.max_bytes) throw new Error(`Invalid screenshot file or size: ${name}`);
    const image = await readFile(filename);
    if (image.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || image.subarray(12, 16).toString() !== 'IHDR' || !image.subarray(-12).includes(Buffer.from('IEND'))) {
      throw new Error(`Expected a complete PNG browser capture: ${name}`);
    }
    const width = image.readUInt32BE(16), height = image.readUInt32BE(20);
    if (Math.min(width, height) < 360 || Math.max(width, height) > 1280) throw new Error(`Screenshot dimensions are outside the competition limits: ${name}`);
  }
}

async function assembleSite() {
  validateOutputLocation();
  const inventory = readAppTree(join(repository, 'app'), caps);
  await validateScreenshots();
  await mkdir(destination, { recursive: true });
  const outputInfo = await lstat(destination);
  if (!outputInfo.isDirectory() || outputInfo.isSymbolicLink() || (await readdir(destination)).length) {
    throw new Error('The output directory must be empty and must not be a symbolic link. Use a fresh MAKEFUN_OUTPUT_DIR.');
  }
  await cp(join(repository, 'app'), join(destination, 'app'), { recursive: true });
  await cp(join(repository, 'screenshots'), join(destination, 'screenshots'), { recursive: true });
  // Preserve buildDossier's canonical bytes: no metadata, timestamps, or reserialization.
  const dossier = buildDossier(destination, caps);
  if (Buffer.byteLength(dossier) > 1.5 * 1024 * 1024) throw new Error('Dossier exceeds 1.5 MiB.');
  await writeFile(join(destination, 'dossier.json'), dossier);
  console.log(`STATISTIKA: ${inventory.count} app entries, ${inventory.totalBytes} app bytes, four browser captures, ${dossier.byteLength} dossier bytes.`);
}

await assembleSite();
