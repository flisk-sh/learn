---
title: How to serve a React app from an Express server
description: "One Node server for the page and the API: the order of the routes, a proxy while you work, React Router, and the errors people meet. With Vite and Express 5."
course: node-react
sources:
  - [Serving static files in Express, https://expressjs.com/en/starter/static-files.html]
  - [Moving to Express 5, https://expressjs.com/en/guide/migrating-5/]
  - [Server proxy (Vite), https://vite.dev/config/server-options.html#server-proxy]
  - [npm ci, https://docs.npmjs.com/cli/v12/commands/npm-ci/]
---
**Build the page with `vite build`, and let Express send the folder `dist` after your API routes.** Then one program answers for both, at one address. You need no CORS settings and no second host.

This page uses Express 5.3, React 19, Vite 8 and Node.js 22. Every file and command on it was run on 2026-12-25.

## The server

Your React app is at the top of the folder, with `index.html` and `src/`. The server is in `server/`. Install Express with `npm install express`, and save this as `server/index.js`:

```js
import { fileURLToPath } from 'node:url';
import express from 'express';

const PAGE = fileURLToPath(new URL('../dist', import.meta.url));
const app = express();

// 1. The API comes first.
app.get('/api/hello', (req, res) => {
  res.json({ text: 'Hello from Express' });
});

// 2. An unknown API address answers with JSON, never with your page.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'There is nothing at this address.' });
});

// 3. The files that "vite build" made.
app.use(express.static(PAGE));

// 4. Every other address gets the page, so React Router can show it.
app.get('/{*path}', (req, res) => {
  res.sendFile('index.html', { root: PAGE });
});

const server = app.listen(process.env.PORT || 3000, (error) => {
  if (error) throw error;
  console.log(`Listening on http://localhost:${server.address().port}`);
});
```

**The order decides everything.** Express takes the first route that fits. If part 4 came first, a question to `/api/hello` would get your page back, as HTML.

Leave out part 4 when your app has only one page. You need it when React Router shows addresses such as `/settings`, because there is no file with that name.

## The two settings

In `package.json`, the app is a module and has four scripts:

```json
{
  "type": "module",
  "scripts": {
    "dev": "vite",
    "dev:server": "node --watch server/index.js",
    "build": "vite build",
    "start": "node server/index.js"
  }
}
```

In `vite.config.js`, the proxy hands every request for `/api` to Express while you work:

```js
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
```

In React, ask for `/api/hello`, without `http://localhost:3000` in front. The same line then works on your computer and online.

## Start it

While you work, two programs run, each in its own terminal. Open the address that Vite prints:

```bash
npm run dev:server
npm run dev
```

As it will be online, one program runs. Open [localhost:3000](http://localhost:3000):

```bash
npm run build
npm start
```

## Put it online

Any host that runs Node.js can do it. It needs three commands, and it has to tell your app the port in `PORT`:

```bash
npm ci
npm run build
npm start
```

Commit `package-lock.json`, because `npm ci` stops without it. Do not commit `dist`: the host makes it again from your code.

## When it does not work

| You see | Why, and what to do |
| --- | --- |
| `vite: not found` in the build | `NODE_ENV` is `production`, so npm left out the dev dependencies, and Vite is one of them. Install with `npm ci --include=dev` |
| `Unexpected token '<'` in the browser | You asked the API and got your page, which starts with `<`. Put part 4 below the API routes, keep part 2, and check the address |
| `Missing parameter name` when the server starts | `app.get('*')` is from Express 4. Write `app.get('/{*path}')` |
| `ENOENT` and `dist/index.html` | There is no build yet, or the path to it is wrong. Run `npm run build`, and make the path from `import.meta.url` as above |
| A reload of `/settings` answers 404 | The server knows no such file. Add part 4 of the server |
| `502` from `/api` while you work | Vite runs, and Express does not. Start `npm run dev:server` |
