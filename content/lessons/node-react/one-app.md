---
title: One app, ready to leave your computer
minutes: 9
icons: [package, code]
computer: own
sources:
  - [Building for production (Vite), https://vite.dev/guide/build.html]
  - [Serving static files in Express, https://expressjs.com/en/starter/static-files.html]
  - [Config (The Twelve-Factor App), https://12factor.net/config]
  - [How Ship runs a Node app, https://github.com/flisk-sh/ship#readme]
---
**While you work there are two programs. Online there should be one.** Vite is a tool for you, not a server for visitors. For them it makes plain files once, and your Node server sends those.

## Build the page

```bash
npm run build
```

Look into the folder `dist`. There is an `index.html` and a folder `assets`. A file there has a name such as `index-` and some letters. The letters come from the content: when the content changes, the name changes. So a browser never shows an old file by mistake.

`dist` is in `.gitignore`. Ship builds the page again from your code, so what is online always comes from a commit.

## Let Node send it, and read its settings

Two parts are new, so save the whole file again as `server/app.js`:

```js
import { fileURLToPath } from 'node:url';
import express from 'express';
import { checkJob, createJobs } from './jobs.js';
import { needPassword } from './password.js';

const PAGE = fileURLToPath(new URL('../dist', import.meta.url));

export function createApp({ password = process.env.APP_PASSWORD, learnCode = process.env.LEARN_CODE } = {}) {
  const app = express();
  const jobs = createJobs();
  app.disable('x-powered-by');

  app.get('/api/jobs', (req, res) => {
    res.json(jobs.all());
  });

  // The order matters: first the password, then the body.
  app.post('/api/jobs', needPassword(password), express.json({ limit: '10kb' }), (req, res) => {
    const { job, problems } = checkJob(req.body);
    if (problems) return res.status(400).json({ error: 'Some fields need a change.', problems });
    res.status(201).json(jobs.add(job));
  });

  // Flisk Learn reads this to see that the settings of this app are yours.
  app.get('/api/learn', (req, res) => {
    res.json({ code: learnCode ?? '' });
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'There is nothing at this address.' });
  });

  app.use(express.static(PAGE));

  // Four arguments make this the place where errors end up. It has to come last.
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : 'The server could not read the request.' });
  });

  return app;
}
```

- `express.static` sends the files of one folder and nothing else. `.env` and the code of the server are not in `dist`, so nobody can open them.
- The path is made from the place of this file. It works no matter where the app is started from.

## Settings are not code

Your app now reads three things from outside:

| Name | What it is | Who sets it online |
| --- | --- | --- |
| `PORT` | The port to listen on | Ship |
| `APP_PASSWORD` | Your password for adding | You |
| `LEARN_CODE` | A code that Learn gives you | You |

The same code runs on your computer and online, with other settings. You can change a password without a commit, and somebody who copies your repository gets no secret.

`LEARN_CODE` is a small proof. Only somebody who can change the settings of this app can make it answer with your code. That is how Learn knows that the app is yours. Everybody can read the answer, so never use a password as this code.

## Try it as Ship will

```bash
npm run build
APP_PASSWORD=try-it LEARN_CODE=hello npm start
```

Open [localhost:3000](http://localhost:3000). The page and the API now come from one program. [localhost:3000/api/learn](http://localhost:3000/api/learn) shows `{"code":"hello"}`. Stop it with Ctrl+C.

Then send it to GitHub. Ship reads the repository, not your computer:

```bash
npm test
git add .
git commit -m "Serve the page from the Node server"
git push
```
