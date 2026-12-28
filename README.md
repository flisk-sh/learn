# learn.flisk.si

One place to learn Flisk and AI engineering, in these steps:

| Step | What it is | Needs |
| --- | --- | --- |
| **Course** | Short lessons to read. A lesson with commands has a computer beside it to run them. The Flisk Ecosystem track prepares you for the exam. | Nothing to read; the same as a lab to use the computer |
| **Lab** | Work on a computer. A step passes when its command exits with 0 there. | Sign-in (through login.flisk.si) and a Fleet provider, or your own computer |
| **Exam** | A practice exam with a reason and a source for each answer. The real exam is not open yet. | Nothing |
| **Certificate** | At the end of a course with an app: Learn opens your live app and checks it ([ADR 22](docs/adr/0022-a-certificate-for-a-working-app.md)). | Sign-in, and your app on Ship |

[Ask](https://learn.flisk.si/ask) answers a question from the Flisk docs and names the pages.

Why it is built this way: [docs/adr](docs/adr). What comes next: [docs/plan.md](docs/plan.md).

## Run it

```bash
bun run dev
```

Opens on http://localhost:8894 with a pretend Fleet and a pretend model, signed in as `dev-learner`.
`LEARN_DEV_MODEL=off` shows Ask without written answers; `LEARN_DEV_SIGNED_OUT=1` shows the site to a visitor.

```bash
bun test test
```

## Change the content

| To change | Edit | Then run |
| --- | --- | --- |
| A course, or the order of lessons | `content/courses.yaml` | |
| A lesson | `content/lessons/<course>/<lesson>.md`. `files: [a.js]` adds Edit buttons, `computer: own` says it is not for a Fleet computer ([ADR 20](docs/adr/0020-a-computer-beside-every-lesson-with-commands.md)) | |
| A page that answers one question people search for | `content/guides/<slug>.md`, and the same name in `content/uk/guides`. `course` is the course it leads to ([ADR 26](docs/adr/0026-answer-one-question.md)). Run every command on it first | |
| The page for people who want to make a course | `teachPage` in `src/site.js` ([ADR 33](docs/adr/0033-courses-by-other-people.md)) | |
| A lab | `content/labs/<lab>.yaml` (the AI Engineering order is in `content/parts.yaml`). `project: <folder>` says that it runs in the learner's own repository ([ADR 21](docs/adr/0021-the-learner-sets-everything-up.md)) | `bun scripts/labs-data.mjs` |
| A practice question | `content/exam/foundations-practice-1.json`. The right answers come first in `options`; the page shuffles them | |
| The short handbook | `docs/handbook/handbook.html` | `sh docs/handbook/build.sh` |
| The Extended Edition | `docs/handbook/extended/` (add a source to `sources.md`) | `sh docs/handbook/extended/build.sh` |
| The Product Guide | `docs/handbook/products/products.js`. Every product on the map needs an entry, with its source | `sh docs/handbook/products/build.sh` |
| What "Check my app" looks at | `src/app-check.js`; which course has a certificate: `src/certificate-kinds.js`. badges.flisk.si needs a page for each kind | |
| How a certificate looks | `web/certificate-art.js` and `web/qr.js`. Copy both to `src/` in flisk-sh/badges, unchanged. The words on each kind, in both languages: `LOOK` in `web/certificate.js` | |
| The picture of a shared course link | `scripts/render-course-pictures.mjs`, for each course with a certificate | `bun scripts/render-course-pictures.mjs` |
| The Ukrainian of a page | `content/uk/pages.yaml`, or `content/uk/live.yaml` for text that appears later. The English text is the key ([ADR 23](docs/adr/0023-learn-in-ukrainian.md)). `bun test test/uk.test.js` names what is missing | |
| The Ukrainian of a lesson or a lab | `content/uk/lessons/<course>/<lesson>.md` (`<<1>>` stands for the first block of code) and `content/uk/labs/<lab>.yaml`. When the English changes, change this too, then put the new mark in `of` ([ADR 24](docs/adr/0024-the-node-and-react-course-in-ukrainian.md)) | |
| The Ukrainian of a practice question | `content/uk/exam/foundations-practice-1.yaml`: the words only, with the options in the order of the English file. Then put the new mark in `of` ([ADR 29](docs/adr/0029-the-exams-in-ukrainian.md)) | |
| A page's layout | `src/site.js`, `web/app.css`, `web/app.js` | `bun scripts/render-next-cta.mjs` |

Some content belongs to other repositories. Change it there, then bring it in:

```bash
bun scripts/sync-content.mjs <flisk-cli checkout> <flisk.si checkout>
```

That covers the Flisk 101 lessons (`content/101`), the docs behind Ask, the product icons and the product map (`web/assets`). It reads `origin/main` of both. A weekly job fails when a copy is out of date.

## How it runs

`scripts/build.mjs` turns the content into static files in `dist/`. Static files do not use Flisk's shared limit of 100,000 Worker requests a day, so reading and the practice exam should keep working when it is used up. The Worker (`src/index.js`) runs only for `/api/*`, `/auth/*` and `/healthz`.

A merge to `main` deploys. `wrangler.toml` lists the address, the bindings to Inference and Ship, and the secrets. Calls to Fleet are signed with `FS1_KEY_<time>`, which flisk-sh/secrets makes and replaces.

## Where learners stop

For a course with a certificate, Flisk Analytics counts these steps (Events tab of learn.flisk.si there), in both languages together:

| Event | When |
| --- | --- |
| `node-react.start`, `node-react.continue` | The course button on the course page: the first time, or by somebody who comes back |
| `node-react.halfway`, `node-react.finish` | "Done" on the last lesson of the first half of the chapters, and of the course |
| `node-react.check`, `node-react.passed` | "Check my app" was pressed, and the app passed |
| `sign_in` | A sign-in link was pressed, on any page of Learn |

The Pages tab has the views of the course page and of each lesson and lab. It lists the ten busiest pages, so for the rest ask for one day at a time. An event has no GitHub name, repository or typed text. Like a page view, it has a visitor code that changes every day, so nobody can be followed from one day to the next, and the numbers are counts of steps, not of the same people.

## Limits to know

- A written answer is capped at 60 a day for everyone and 12 a day per visitor (`LEARN_AI_PER_DAY`).
- "Check my app": 10 times an hour for each person, and about 300 a day for everyone.
- A command on a computer may run for 60 seconds, and for 4 minutes in a lab with a model (`secondsFor` in `src/lab-steps.js`). Some providers allow less; then theirs counts.
- Each command is a new shell. In a lab, a `.env` file in the lab's folder is loaded before every command. In a lesson, the folder you went to with `cd` is kept.
- Finished lessons and passed steps are kept in the learner's browser, not on the server.

## Licence

MIT. See [LICENSE](LICENSE).

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, tests and the pull request checklist, and [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Git hooks

`bun install` turns them on (`git config core.hooksPath .githooks`). Before a commit, `bun run check` makes sure every module parses and imports. Before a push, `bun test test` runs.

## On a real computer

`FLEET_GRANT_FILE=<file> bun scripts/real-check.mjs` presses every Run button of every lesson on a real Fleet computer, in about a minute and for a few cents. A person approves it once with a click ([how](https://fleet.flisk.si/SKILL.md)). Run it when a lesson, `src/labs.js` or the provider changes.

## End-to-end tests

`bun run e2e` starts the site and runs the Playwright suite in `e2e/` with your installed Chrome. Set `BASE_URL=https://learn.flisk.si` to test the live site.
