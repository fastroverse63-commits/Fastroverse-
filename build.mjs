// Build script for OG Animation Studio
// Produces:
//   1. dist/ (installable PWA web app served by server.js)
//   2. releases/OG-Animation-Standalone.html (100% offline single-file HTML app)
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const relDir = path.join(root, 'releases');
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(relDir, { recursive: true });

// 1. Bundle JS with esbuild (all Three.js modules & studio code included offline)
const res = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  outfile: path.join(distDir, 'app.js'),
  write: true,
  logLevel: 'info'
});

const css = fs.readFileSync(path.join(root, 'src/ui/styles.css'), 'utf8');
const template = fs.readFileSync(path.join(root, 'src/ui/template.html'), 'utf8');
const jsBundle = fs.readFileSync(path.join(distDir, 'app.js'), 'utf8');

// 2. Write dist/ PWA assets
fs.writeFileSync(path.join(distDir, 'styles.css'), css);
const webHtml = template
  .replace('<!--OG_STYLES-->', '<link rel="stylesheet" href="./styles.css" />')
  .replace('<!--OG_SCRIPTS-->', '<script src="./app.js"></script>');
fs.writeFileSync(path.join(distDir, 'index.html'), webHtml);

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
  <rect width="192" height="192" rx="38" fill="#12151b"/>
  <path d="M96 32L152 64V128L96 160L40 128V64L96 32Z" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b" stroke-width="10" stroke-linejoin="round"/>
  <path d="M96 32V96M96 96L152 64M96 96L40 64" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/>
  <circle cx="96" cy="96" r="14" fill="#38bdf8"/>
</svg>`;
fs.writeFileSync(path.join(distDir, 'icon.svg'), iconSvg);

fs.writeFileSync(path.join(distDir, 'manifest.json'), JSON.stringify({
  name: 'OG Animation Studio',
  short_name: 'OG Animation',
  description: 'Free AI 3D Video & Animation Studio with Blender/GLB export.',
  start_url: './index.html',
  display: 'standalone',
  background_color: '#0f1115',
  theme_color: '#0f1115',
  icons: [{ src: './icon.svg', sizes: 'any', type: 'image/svg+xml' }]
}, null, 2));

fs.writeFileSync(path.join(distDir, 'sw.js'), `
const CACHE = 'og-anim-v1';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './manifest.json', './icon.svg'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))));
self.addEventListener('fetch', (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));
`.trim());

// 3. Build 100% self-contained single-file HTML (works offline anywhere, double-click to launch)
const standaloneHtml = template
  .replace('<link rel="manifest" href="./manifest.json" />', '')
  .replace('<!--OG_STYLES-->', `<style>${css}</style>`)
  .replace('<!--OG_SCRIPTS-->', `<script>${jsBundle.replace(/<\/script>/gi, '<\\/script>')}</script>`);
const standalonePath = path.join(relDir, 'OG-Animation-Standalone.html');
fs.writeFileSync(standalonePath, standaloneHtml);

console.log(`Built dist/ and ${standalonePath} (${Math.round(Buffer.byteLength(standaloneHtml) / 1024)} KB standalone)`);
