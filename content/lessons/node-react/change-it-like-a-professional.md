---
title: A branch, a test and a pull request
minutes: 15
icons: [code, checks]
computer: own
sources:
  - [GitHub flow, https://docs.github.com/en/get-started/using-github/github-flow]
  - [Workflow syntax (GitHub), https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax]
  - [Secure use of actions (GitHub), https://docs.github.com/en/actions/reference/security/secure-use]
  - [You Might Not Need an Effect (React), https://react.dev/learn/you-might-not-need-an-effect]
---
**In a team nobody pushes to the main branch.** You make a branch, show the change, let the checks run, and then it goes in. Do it alone too: an interviewer can open your pull request and see how you work.

The change: a search field above the list. Every visitor can use it, also without the password.

## Start a branch

```bash
git switch -c search
```

`main` stays as it is, and stays online. If the idea is bad, you delete the branch.

## Write the rule first

What does the search find? Decide it in a function without any React, because a function is easy to test. Save this as `src/filter.js`:

```js
// The applications whose company or role contains the text. Capital letters make no difference.
export function filterJobs(jobs, text) {
  const wanted = text.trim().toLowerCase();
  return jobs.filter((job) => `${job.company} ${job.role}`.toLowerCase().includes(wanted));
}
```

Save this as `test/filter.test.js`:

```js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterJobs } from '../src/filter.js';

const jobs = [
  { id: 1, company: 'Blue Door Coffee', role: 'Frontend developer' },
  { id: 2, company: 'North Harbour Maps', role: 'Node.js developer' },
];
const ids = (text) => filterJobs(jobs, text).map((job) => job.id);

test('finds a company or a role, whatever the capital letters', () => {
  assert.deepEqual(ids('COFFEE'), [1]);
  assert.deepEqual(ids(' node '), [2]);
});

test('an empty search shows everything, and an unknown word shows nothing', () => {
  assert.deepEqual(ids(''), [1, 2]);
  assert.deepEqual(ids('bakery'), []);
});
```

```bash
npm test
```

## Use it in the page

Four parts change, so save the whole file again as `src/App.jsx`:

```jsx
import { useEffect, useRef, useState } from 'react';
import { getJobs } from './api.js';
import { filterJobs } from './filter.js';
import { JobForm } from './JobForm.jsx';
import { JobList } from './JobList.jsx';

export function App() {
  const [jobs, setJobs] = useState([]);
  const [state, setState] = useState('loading');
  const [text, setText] = useState('');
  const searched = useRef(false);

  useEffect(() => {
    const stop = new AbortController();
    getJobs(stop.signal)
      .then((list) => { setJobs(list); setState('ready'); })
      .catch(() => { if (!stop.signal.aborted) setState('error'); });
    return () => stop.abort();
  }, []);

  function added(job) {
    setJobs((list) => [...list, job]);
    // Counts that an application was added. It sends the name of the event, never the company or the role.
    window.flisk && window.flisk('job_added');
  }

  function search(event) {
    setText(event.target.value);
    // Once for each visit, not for every letter.
    if (!searched.current) window.flisk && window.flisk('jobs_searched');
    searched.current = true;
  }

  return (
    <main>
      <h1>Job tracker</h1>
      <p>These applications are examples. Everybody can read them, and only the owner can add one.</p>
      <div className="field">
        <label htmlFor="search">Search by company or role</label>
        <input id="search" type="search" value={text} onChange={search} />
      </div>
      <JobList jobs={filterJobs(jobs, text)} state={state} />
      <JobForm onAdded={added} />
    </main>
  );
}
```

- **The filtered list is not state.** It can always be worked out from `jobs` and `text`. If you kept it as a third state, one day the three would not agree.
- `useRef` remembers something without drawing the page again. Here it remembers that the event was sent.

Look at it with `npm run dev:server` and `npm run dev`, as before.

## Let GitHub check every change

Your tests help only when somebody runs them. Save this as `.github/workflows/check.yml`:

```yaml
name: Check
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - run: npm ci --ignore-scripts
      - run: npm test
      - run: npm run build
```

- It does what Ship does: a clean copy, `npm ci`, a build. What passes here will build there. `--ignore-scripts` keeps the packages from running programs of their own while they are installed. Ours do not need any.
- The long number after `@` is one exact version of the action. A name such as `v7` can point to other code tomorrow.
- `contents: read` gives the job no right to change your repository.

## Show the change

```bash
git add .
git commit -m "Search by company or role"
git push -u origin search
```

If GitHub refuses the push and names the `workflow` scope, Git is signed in with a token that may not add checks. Sign Git in again, as in the table under the first push in [the first lesson](/courses/node-react/your-account-and-your-project), and push again.

Git prints a link that opens a pull request. Write three things in it: what changes, why, and how you checked it. For example:

```text
Adds a search field above the list.

With many applications the list is long, and people look for one company.
Checked: npm test, and by hand on a phone at 390 px. An empty search shows everything.
```

Read your own change on GitHub before you merge it. You will find something: a word, a line that you left by mistake. Wait until **Check** is green, then press **Merge pull request**.

## See it in the numbers

A merge is a push to `main`, so Ship deploys it: by itself while the app runs, or on the next visit. Then open the app on your phone and search for something. In Analytics, the tab **Events** shows `jobs_searched` next to `job_added`.

On your computer, go back to `main` and get the merged code:

```bash
git switch main
git pull
```

That is the whole circle: an idea, a branch, a test, a review, a release and a number that says if it was used. Every team does it in some form.

**If a release goes wrong,** open the merged pull request and press **Revert**. It makes a new pull request that takes the change back. Repair it afterwards, in peace.
