import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';

const vercel = JSON.parse(
  await readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
);
const headersFor = (pathname) =>
  Object.fromEntries(
    vercel.headers
      .filter(({ source }) => source === '/(.*)' || source === pathname)
      .flatMap(({ headers }) => headers.map(({ key, value }) => [key, value])),
  );
const root = resolve(process.argv[2] || 'dist');
const port = Number(process.argv[3] || 4321);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

export function serve(directory = root) {
  return createServer(async (request, response) => {
    const base = resolve(directory);
    const requestPath = new URL(request.url, 'http://localhost').pathname;
    const headers = headersFor(requestPath);
    let path;
    let status = 200;
    try {
      const pathname = decodeURIComponent(requestPath);
      path = resolve(base, '.' + pathname);
      if (path !== base && !path.startsWith(base + sep))
        throw new Error('Outside static directory');
      if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
      if (!(await stat(path)).isFile()) throw new Error('Unknown static file');
    } catch {
      path = resolve(base, '404.html');
      status = 404;
    }
    try {
      const body = await readFile(path);
      response.writeHead(status, {
        ...headers,
        'Content-Type': mime[extname(path)] ?? 'application/octet-stream',
      });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch {
      response.writeHead(404, headers);
      response.end();
    }
  });
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === new URL(import.meta.url).pathname
) {
  serve().listen(port, '127.0.0.1', () =>
    console.log('Static files at http://127.0.0.1:' + port),
  );
}
