// Local preview: node serve.mjs, then open http://localhost:5177/docs/?demo
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.dirname(fileURLToPath(import.meta.url)), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
http.createServer((q, s) => {
  let p = path.normalize(path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (p.endsWith(path.sep)) p += 'index.html';
  const ok = ['docs', 'private'].some(d => p.startsWith(path.join(root, d) + path.sep));
  if (!ok || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(ok ? 404 : 302, ok ? {} : { location: '/docs/?demo' }); return s.end(); }
  s.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(s);
}).listen(5177, 'localhost', () => console.log('http://localhost:5177/docs/?demo'));
