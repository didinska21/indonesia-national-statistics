// Local preview of app/, with no dependency installation or compilation.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = fileURLToPath(new URL('./app/', import.meta.url));
const portFlag = process.argv.indexOf('--port');
const port = Number(portFlag < 0 ? 8080 : process.argv[portFlag + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Supply a port between 1 and 65535.');
const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
};

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url || '/', 'http://127.0.0.1').pathname);
    const filename = resolve(siteRoot, `.${pathname.endsWith('/') ? pathname + 'index.html' : pathname}`);
    if (!filename.startsWith(siteRoot.endsWith(sep) ? siteRoot : siteRoot + sep)) {
      response.writeHead(403).end('Access outside app/ is not allowed.');
      return;
    }
    const bytes = await readFile(filename);
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(filename)] || 'application/octet-stream',
      'Content-Length': bytes.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(bytes);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' }).end('This file is not part of STATISTIKA.');
  }
}).listen(port, '127.0.0.1', () => console.log(`STATISTIKA preview: http://127.0.0.1:${port}`));
