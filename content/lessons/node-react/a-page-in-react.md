---
title: A page in React
minutes: 20
icons: [browser, code]
computer: own
sources:
  - [Thinking in React, https://react.dev/learn/thinking-in-react]
  - [useEffect (React), https://react.dev/reference/react/useEffect]
  - [Getting started (Vite), https://vite.dev/guide/]
  - [Server proxy (Vite), https://vite.dev/config/server-options.html#server-proxy]
  - [Labeling controls (W3C), https://www.w3.org/WAI/tutorials/forms/labels/]
---
**React lets you describe how the page looks for some data. When the data changes, React changes the page.** You write components, which are functions that return what to show.

This page has three: `App` holds the data, `JobList` shows it, and `JobForm` adds to it.

## Install React and Vite

```bash
npm install --save-exact react@19.3.1 react-dom@19.3.1
npm install --save-exact --save-dev vite@8.4.4 @vitejs/plugin-react@6.3.1
```

A browser cannot read JSX, the HTML-like text inside React code. **Vite** turns it into plain JavaScript, and shows your changes at once while you work. It is a dev dependency, because only the build needs it.

Save this as `vite.config.js`:

```js
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // While you work, Vite serves the page and hands every request for /api to your Node server.
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
```

In `package.json`, add two scripts below `"start"`:

```json
    "build": "vite build",
    "dev": "vite",
```

## The page around the app

Save this as `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Job tracker</title>
    <meta name="description" content="A small app that keeps track of job applications. Demo data only.">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

Save this as `src/main.jsx`:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

## One place that talks to the server

Save this as `src/api.js`:

```js
// Answers the data, or throws an Error with a sentence for the person who looks at the page.
async function call(options) {
  const res = await fetch('/api/jobs', options);
  const body = await res.json().catch(() => null);
  if (res.ok && body) return body;
  const error = new Error(body?.error ?? `The server answered ${res.status}. Try again in a minute.`);
  error.problems = body?.problems ?? {};
  throw error;
}

export const getJobs = (signal) => call({ signal });

export const addJob = (job, password) => call({
  method: 'POST',
  headers: { 'content-type': 'application/json', authorization: `Bearer ${password}` },
  body: JSON.stringify(job),
});
```

`fetch` does not throw when the server answers `401` or `500`. It throws only when no answer comes. That is why the code looks at `res.ok`. Many people get this wrong.

## The list, in all four states

A request takes time and can fail, so a list has four states: loading, failed, empty and full. A page that forgets one of them shows an empty screen, and nobody knows why. Save this as `src/JobList.jsx`:

```jsx
export function JobList({ jobs, state }) {
  if (state === 'loading') return <p role="status">Loading the list...</p>;
  if (state === 'error') return <p role="alert">The list did not load. Reload the page to try again.</p>;
  if (jobs.length === 0) return <p>No applications here.</p>;
  return (
    <ul className="jobs">
      {jobs.map((job) => (
        <li key={job.id}>
          <strong>{job.company}</strong>
          <span>{job.role}</span>
          <em>{job.status}</em>
        </li>
      ))}
    </ul>
  );
}
```

- `key` tells React which line is which when the list changes. Use the id, not the position.
- `role="status"` and `role="alert"` make a screen reader say the text when it appears.
- React shows `{job.company}` as plain text. If a company is called `<script>`, nothing runs.

## The form

Save this as `src/JobForm.jsx`:

```jsx
import { useId, useState } from 'react';
import { addJob } from './api.js';

function Field({ label, problem, onText, ...input }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} required aria-invalid={Boolean(problem)} aria-describedby={problem ? `${id}-problem` : undefined} onChange={(event) => onText(event.target.value)} {...input} />
      {problem && <span id={`${id}-problem`} className="problem">{problem}</span>}
    </div>
  );
}

export function JobForm({ onAdded }) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      onAdded(await addJob({ company, role }, password));
      setCompany('');
      setRole('');
    } catch (e) {
      setError(e);
    }
    setSending(false);
  }

  return (
    <form onSubmit={submit}>
      <h2>Add an application</h2>
      <Field label="Company" value={company} onText={setCompany} maxLength={80} problem={error?.problems?.company} />
      <Field label="Role" value={role} onText={setRole} maxLength={80} problem={error?.problems?.role} />
      <Field label="Password" value={password} onText={setPassword} type="password" autoComplete="current-password" />
      <button type="submit" disabled={sending}>{sending ? 'Adding...' : 'Add'}</button>
      {error && <p role="alert" className="problem">{error.message}</p>}
    </form>
  );
}
```

- **State** is what a component remembers. `useState('')` gives the value and a function that changes it. When it changes, React calls the component again.
- **Every input has a label.** `htmlFor` and `id` tie them together, so a click on the word goes to the field and a screen reader says it. `useId` makes an id that no other field has.
- **The button is off while the form is sending.** Otherwise a double click adds the job twice.
- **After an error the text stays.** Nobody wants to type it again.
- The password is only in the memory of the page. It is gone when you close it.

## Put it together

Save this as `src/App.jsx`:

```jsx
import { useEffect, useState } from 'react';
import { getJobs } from './api.js';
import { JobForm } from './JobForm.jsx';
import { JobList } from './JobList.jsx';

export function App() {
  const [jobs, setJobs] = useState([]);
  const [state, setState] = useState('loading');

  useEffect(() => {
    const stop = new AbortController();
    getJobs(stop.signal)
      .then((list) => { setJobs(list); setState('ready'); })
      .catch(() => { if (!stop.signal.aborted) setState('error'); });
    return () => stop.abort();
  }, []);

  function added(job) {
    setJobs((list) => [...list, job]);
  }

  return (
    <main>
      <h1>Job tracker</h1>
      <p>These applications are examples. Everybody can read them, and only the owner can add one.</p>
      <JobList jobs={jobs} state={state} />
      <JobForm onAdded={added} />
    </main>
  );
}
```

- `useEffect` runs after the page is shown. The empty list `[]` means once, not after every change.
- The function that it returns cleans up. `StrictMode` runs every effect twice while you work, to show you a missing clean-up. Without `abort` you would have two requests racing.
- `[...list, job]` makes a new list. React compares the old one with the new one. If you change the old list with `push`, React sees no difference and shows nothing new.
- `jobs` lives in `App` because both other components need it. This is called *lifting state up*.

A little style makes it a page that you like to show. Save this as `src/style.css`:

```css
:root { color-scheme: light dark; --line: light-dark(#d9dde3, #343a43); --soft: light-dark(#5b6470, #a7b0bc); --blue: light-dark(#1d5fd1, #8ab4ff); --red: light-dark(#b3261e, #ffb4ab); font-family: system-ui, sans-serif; line-height: 1.5; }
body { margin: 0; }
main { max-width: 40rem; margin: 0 auto; padding: 2rem 1.25rem; }
h1 { margin: 0; font-size: 2.25rem; line-height: 1.15; }
h2 { margin: 0; font-size: 1.25rem; }
.jobs { margin: 1.5rem 0; padding: 0; list-style: none; }
.jobs li { display: flex; flex-wrap: wrap; gap: .25rem .75rem; padding: .75rem 0; border-top: 1px solid var(--line); }
.jobs span { flex: 1; min-width: 10rem; color: var(--soft); }
form { display: grid; gap: 1rem; padding: 1.25rem; border: 1px solid var(--line); border-radius: .75rem; }
.field { display: grid; gap: .25rem; }
input { padding: .6rem .75rem; border: 1px solid var(--soft); border-radius: .5rem; font: inherit; }
input[aria-invalid="true"] { border-color: var(--red); }
button { justify-self: start; min-height: 2.75rem; padding: 0 1.25rem; border: 0; border-radius: .5rem; background: var(--blue); color: light-dark(#fff, #10151c); font: inherit; font-weight: 600; cursor: pointer; }
button:disabled { opacity: .6; cursor: default; }
.problem { margin: 0; color: var(--red); }
```

`light-dark()` holds a color for a light screen and one for a dark screen. The page follows the setting of the visitor.

## Look at it

Two programs run while you work. In the first terminal:

```bash
npm run dev:server
```

In the second:

```bash
npm run dev
```

Open [localhost:5173](http://localhost:5173). Then try to break it:

- Add an application with a wrong password. The page says so, and your text is still there.
- Add one with the right password. It appears in the list.
- Stop the server in the first terminal and reload the page. You see the sentence for the failed state.

Then keep your work:

```bash
git add .
git commit -m "Add the page in React"
git push
```
