/**
 * Servidor estático mínimo (Bun) para el build de producción en dist/.
 * Uso: bun scripts/serve-dist.mjs   →   http://127.0.0.1:4173
 */
import { existsSync, statSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';

const root = join(import.meta.dir, '..', 'dist');
const port = Number(process.env.PORT ?? 4173);
const hostname = '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

if (!existsSync(root)) {
  console.error('No existe dist/. Ejecuta primero: bun run build');
  process.exit(1);
}

const server = Bun.serve({
  port,
  hostname,
  fetch(req) {
    const url = new URL(req.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';

    // Normaliza y evita escapar de dist/.
    const rel = normalize(pathname).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
    let filePath = join(root, rel);
    if (!filePath.startsWith(root)) return new Response('Forbidden', { status: 403 });

    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      // SPA: cualquier ruta desconocida sirve index.html
      filePath = join(root, 'index.html');
    }

    const ext = extname(filePath).toLowerCase();
    const headers = { 'Content-Type': MIME[ext] ?? 'application/octet-stream' };
    if (rel.startsWith('assets/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    return new Response(Bun.file(filePath), { headers });
  }
});

console.log(`Sonoforge (dist) disponible en http://${hostname}:${server.port}`);
