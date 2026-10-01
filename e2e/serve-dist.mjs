// Static server for the prerendered docs (`dist/docs/browser`) that behaves like GitHub Pages:
// the site lives under DOCS_BASE, `/dir` redirects to `/dir/` (keeping the query), `/dir/` serves `dir/index.html`,
// and unknown paths get `404.html` (or a plain 404) with status 404. Started by playwright.config.ts.

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const ROOT = resolve(process.env.DOCS_DIST ?? 'dist/docs/browser');
const BASE = process.env.DOCS_BASE ?? '/ngx-primer/';
const PORT = Number(process.env.PORT ?? 4310);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const isFile = async (path) => (await stat(path).catch(() => null))?.isFile() ?? false;

function send(res, status, file) {
  res.writeHead(status, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    'cache-control': 'no-store',
  });
  createReadStream(file).pipe(res);
}

async function notFound(res) {
  const page = join(ROOT, '404.html');
  if (await isFile(page)) return send(res, 404, page);
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
}

createServer(async (req, res) => {
  const { pathname, search } = new URL(req.url ?? '/', 'http://localhost');
  if (pathname === BASE.slice(0, -1)) return res.writeHead(301, { location: BASE + search }).end();
  if (!pathname.startsWith(BASE)) return notFound(res);
  const path = normalize(join(ROOT, decodeURIComponent(pathname.slice(BASE.length))));
  if (path !== ROOT && !path.startsWith(ROOT + sep)) return res.writeHead(400).end();
  if (await isFile(path)) return send(res, 200, path);
  if (await isFile(join(path, 'index.html'))) {
    if (!pathname.endsWith('/'))
      return res.writeHead(301, { location: `${pathname}/${search}` }).end();
    return send(res, 200, join(path, 'index.html'));
  }
  return notFound(res);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`docs: http://127.0.0.1:${PORT}${BASE} -> ${ROOT}`);
});
