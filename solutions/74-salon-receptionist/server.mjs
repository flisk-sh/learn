// Sends the website, and the answers of the receptionist: node server.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { answer } from './receptionist.mjs';

// Only these files are sent. Everything else in the folder stays private.
const files = { '/': ['index.html', 'text/html'], '/booking.mjs': ['booking.mjs', 'text/javascript'] };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/ask') {
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end(await answer(url.searchParams.get('q') || ''));
  }
  const file = files[url.pathname];
  if (!file) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('content-type', `${file[1]}; charset=utf-8`);
  res.end(await readFile(file[0]));
}).listen(process.env.PORT || 3000);
