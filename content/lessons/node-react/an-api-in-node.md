---
title: An API in Node
minutes: 16
icons: [code]
computer: own
sources:
  - [Express routing, https://expressjs.com/en/guide/routing.html]
  - [Express error handling, https://expressjs.com/en/guide/error-handling.html]
  - [HTTP response status codes (MDN), https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status]
  - [npm install, https://docs.npmjs.com/cli/v11/commands/npm-install]
---
**An API is the part that other programs talk to.** Your page will ask it for the list, and send it a new application. It has two addresses:

| Request | What it does | Who may |
| --- | --- | --- |
| `GET /api/jobs` | Gives the list | Everybody |
| `POST /api/jobs` | Adds one application | Only you |

## Describe the project to npm

Save this as `package.json`:

```json
{
  "name": "job-tracker",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.12" },
  "scripts": {
    "start": "node server/index.js",
    "test": "node --test"
  }
}
```

- `"private": true` stops you from publishing the app to npm by mistake.
- `"type": "module"` turns on `import` and `export`.
- `"start"` is how anybody starts the app. Ship looks for this line too.

## Why Express

Node can answer requests alone, with `node:http`. You would then write the routing, the reading of JSON and the sending of files yourself. This course uses **Express** for one reason: it is what you will most often meet in Node jobs, so you should be able to read it.

```bash
npm install --save-exact express@5.3.0
```

`--save-exact` writes `5.3.0` and not `^5.3.0`. The file `package-lock.json` fixes the version of every package below it. Commit that file: with it, Ship installs exactly what you tested.

## The data, and the check of what comes in

Save this as `server/jobs.js`:

```js
// Demo data only: everybody can read this list.
// It lives in the memory of the program, so it starts again with these three each time the server starts.
const DEMO = [
  { id: 1, company: 'Blue Door Coffee', role: 'Frontend developer', status: 'interview' },
  { id: 2, company: 'North Harbour Maps', role: 'Node.js developer', status: 'applied' },
  { id: 3, company: 'Paper Kite Studio', role: 'React developer', status: 'offer' },
];

export function createJobs() {
  const jobs = [...DEMO];
  return {
    all: () => jobs,
    add(job) {
      const added = { id: jobs.length + 1, ...job, status: 'applied' };
      jobs.push(added);
      return added;
    },
  };
}

const MAX = 80;

// Answers { job } when the input is good, or { problems } with one sentence for each wrong field.
export function checkJob(input) {
  const job = {};
  const problems = {};
  for (const field of ['company', 'role']) {
    const value = typeof input?.[field] === 'string' ? input[field].trim() : '';
    if (!value) problems[field] = `Write the ${field}.`;
    else if (value.length > MAX) problems[field] = `Use at most ${MAX} characters.`;
    else job[field] = value;
  }
  return Object.keys(problems).length ? { problems } : { job };
}
```

Three things to notice:

- **Never trust the input.** The form in your page will check it too, but anybody can send a request without your page.
- **Only known fields go through.** `checkJob` builds a new object. If somebody sends `"status": "offer"`, it is left out.
- **All problems at once.** A person who made two mistakes should not find the second one after repairing the first.

## The routes

Save this as `server/app.js`:

```js
import express from 'express';
import { checkJob, createJobs } from './jobs.js';

export function createApp() {
  const app = express();
  const jobs = createJobs();
  app.disable('x-powered-by');

  app.get('/api/jobs', (req, res) => {
    res.json(jobs.all());
  });

  app.post('/api/jobs', express.json({ limit: '10kb' }), (req, res) => {
    const { job, problems } = checkJob(req.body);
    if (problems) return res.status(400).json({ error: 'Some fields need a change.', problems });
    res.status(201).json(jobs.add(job));
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'There is nothing at this address.' });
  });

  // Four arguments make this the place where errors end up. It has to come last.
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : 'The server could not read the request.' });
  });

  return app;
}
```

The number in an answer says whose turn it is:

- **2xx:** it worked. `201` means that something new exists.
- **4xx:** the caller has to change something.
- **5xx:** you have to change something. The visitor gets a short sentence, and the details go to your log. An error text can show how your server is built, so do not send it out.

`limit: '10kb'` refuses a huge body before it fills the memory.

## Start it

`createApp` only builds the app. Starting it is another file, so that a test can use the app without taking a port. Save this as `server/index.js`:

```js
import { createApp } from './app.js';

const server = createApp().listen(process.env.PORT || 3000, (error) => {
  if (error) throw error;
  console.log(`Listening on http://localhost:${server.address().port}`);
});
```

`process.env.PORT` lets the place where the app runs choose the port. Ship sets it to 3000 and waits for an answer there.

```bash
npm start
```

Leave it running, and ask it from a second terminal:

```bash
curl http://localhost:3000/api/jobs
curl -i http://localhost:3000/api/jobs -H 'content-type: application/json' -d '{"company":"Tall Pine Books"}'
```

The first answers with three demo applications. The second answers `400`, and says that the role is missing. Stop the server with Ctrl+C.

Right now everybody could add to the list. The next lesson closes that door.
