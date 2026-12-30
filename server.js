// Lightweight Node.js HTTP server for OG Animation Studio (Cloud Run & local compatible)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const DIST = path.join(process.cwd(), 'dist');
const RELEASES = path.join(process.cwd(), 'releases');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.apk': 'application/vnd.android.package-archive',
  '.zip': 'application/zip',
  '.py': 'text/x-python; charset=utf-8'
};

function serveFile(res, filePath, asDownload = false) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
  if (asDownload) {
    headers['Content-Disposition'] = `attachment; filename="${path.basename(filePath)}"`;
  }
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/favicon.ico') {
    serveFile(res, path.join(DIST, 'icon.svg'));
    return;
  }

  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, app: 'OG Animation Studio' }));
    return;
  }

  if (urlPath.startsWith('/download/')) {
    const safeName = path.basename(urlPath);
    serveFile(res, path.join(RELEASES, safeName), true);
    return;
  }

  const target = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const resolved = path.join(DIST, path.normalize(target));
  if (!resolved.startsWith(DIST)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  serveFile(res, resolved);
});

server.listen(PORT, HOST, () => {
  console.log(`OG Animation Studio listening at http://localhost:${PORT}`);
});
