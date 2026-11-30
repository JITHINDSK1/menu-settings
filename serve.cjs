const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.webm': 'video/webm' };
const port = 4176;
const url = 'http://127.0.0.1:' + port + '/';
const openBrowser = () => execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url]);
const server = http.createServer((req, res) => {
  let name;
  try { name = decodeURIComponent(new URL(req.url, url).pathname.slice(1)) || 'index.html'; }
  catch { res.writeHead(400).end(); return; }
  const type = types[path.extname(name)];
  if (!type || !/^(?:assets\/)?[\w ().-]+$/.test(name)) { res.writeHead(404).end(); return; }
  const file = path.join(__dirname, name);
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404).end(); return; }
    const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Menu-Preview': 'leonida' };
    let start = 0, end = stat.size - 1;
    if (req.headers.range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (match) { start = Number(match[1]); if (match[2]) end = Math.min(end, Number(match[2])); }
      if (!match || start > end) { res.writeHead(416, { 'Content-Range': 'bytes */' + stat.size }).end(); return; }
      headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + stat.size;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(req.headers.range ? 206 : 200, headers);
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(file, {start, end});
    stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy()); stream.pipe(res);
  });
});
const launch = process.argv.includes('--open');
server.on('error', error => {
  if (launch && error.code === 'EADDRINUSE') {
    http.get(url, res => {
      res.resume();
      if (res.headers['x-menu-preview'] === 'leonida') openBrowser();
      else { console.error('Port ' + port + ' is in use.'); process.exitCode = 1; }
    }).on('error', console.error);
  } else { console.error(error.message); process.exitCode = 1; }
});
server.listen(port, '127.0.0.1', () => { console.log(url); if (launch) openBrowser(); });
