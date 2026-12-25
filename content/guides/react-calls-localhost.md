---
title: "React app still calls localhost after you deploy: how to fix it"
description: "Your live page asks http://localhost:3000 and shows ERR_CONNECTION_REFUSED or Failed to fetch. Repair the address, the VITE_ variable or CORS, with every case tested."
course: node-react
sources:
  - [Env variables and modes in Vite, https://vite.dev/guide/env-and-mode]
  - [The cors package, https://expressjs.com/en/resources/middleware/cors.html]
---
**Take the server's address out of the request.** If one server sends the page and answers the API, ask for a path that starts with `/`:

```js
fetch('/api/hello')
```

React runs in your visitor's browser. There, `localhost` means the visitor's own computer, not your server. On your computer it worked because your server was running on it.

Every case on this page was made on purpose on 2026-12-25, with Vite 8, React 19 and Express 5, and looked at in Chromium.

## Keep it working while you develop

With `npm run dev`, Vite sends the page and Express runs on another port. Let Vite pass the API requests on, in `vite.config.js`:

```js
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
```

Now the same `/api/hello` works in both places. How one Express server sends the page too is in [Serve a React app from an Express server](/guides/serve-react-from-express).

## Check that the address is gone

Build again, and look for the old address in the files you deploy:

```bash
npm run build
grep -rl "localhost:3000" dist
```

If the second command prints a file, the address is still in your code, or in a `.env` file: Vite reads `.env.local` for a production build too.

## If the API has an address of its own

When the page and the API are on two hosts, the page needs the full address. Vite writes it into the files **during the build**:

```js
fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/hello`)
```

Without the variable, as on your computer, this asks for `/api/hello`, and Vite passes it on as before.

Set `VITE_API_URL` in the settings of the host that builds the page, for example to `https://api.example.com`, with no `/` at the end. Then build and deploy again. Everyone can read this value in the page, so never put a password or a secret key into it.

The API then has to allow the address of your page. Run `npm install cors`, and add this above your routes in Express:

```js
import cors from 'cors';

app.use(cors({ origin: 'https://www.example.com' }));
```

## What the browser says, and why

Open the developer tools of the browser on your live page, and look at the Console and the Network tab.

| You see | Why, and what to do |
| --- | --- |
| `net::ERR_CONNECTION_REFUSED` and a request to `localhost` | The address is in your code. Use `/api/...`, and build again |
| A request to `/undefined/api/hello`, and `Unexpected token '<'` | The code has no `?? ''`, and `VITE_API_URL` was not there during the build. Set it, and build again. A restart is not enough |
| The same, but the variable is set | Its name does not start with `VITE_`, so Vite keeps it out of the page |
| `No 'Access-Control-Allow-Origin' header is present` | The API does not allow your page. Add `cors` as above, or use one server for both |
| `has a value ... that is not equal to the supplied origin` | The address in `cors` is not exactly the address of your page. Often it has a `/` at the end |
| `URL scheme "localhost" is not supported` | `http://` is missing in front of the address |
