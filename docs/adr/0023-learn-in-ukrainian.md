# 0023. Learn in Ukrainian, as a choice

Status: Accepted (2026-12-25, by the owner). The course and the certificate have their own decisions: [0024](0024-the-node-and-react-course-in-ukrainian.md) and [0025](0025-the-language-of-a-certificate.md). Flisk Platform has its own too (flisk-sh/platform ADR 0016).

## In short

- Every page of the site has a Ukrainian twin under `/uk`. The header has one link to the other language.
- English stays the source text. `content/uk` holds the Ukrainian for each English text, and a test fails when one is missing.
- A page that is not translated stays English, and the list says "EN" beside it.

## Context

The owner asked for Ukrainian on Platform, Learn, the course and the certificate, "so that it could be chosen". Many learners we meet read Ukrainian more easily than English. The site is static pages made by `scripts/build.mjs`, plus `web/app.js`, which writes text later, plus sentences from the server.

flisk-sh/chat already works this way: the English sentence is the key, and its Ukrainian page has its own address.

## Decision

1. **Own addresses.** `/uk`, `/uk/courses/node-react` and so on, made from the same templates as the English page. A person can share one, and a search engine can find it (`hreflang`, sitemap). Nothing on the server changes.
2. **The English text is the key.** `content/uk/pages.yaml` has what stands on finished pages. `content/uk/live.yaml` has what appears later, and only that file goes to the browser. `web/translate.js` has the rules: `{}` for any text, `{n}` for a number, and `{0:урок|уроки|уроків}` for the word that goes with it.
3. **What the page says later** is translated in the browser by `web/uk.js`, before it is painted. `app.js` and the server stay in English and do not know about it. An English visitor downloads nothing more.
4. **Who gets which.** Since 2026-12-27 the choice is the cookie `flisk_lang`, one for every flisk.si site (flisk-sh/.github ADR 0017), and only a click in the header writes it. An older choice in `learn:lang` still counts when there is no such cookie. Only the first page acts on it by itself: with a choice of Ukrainian, or with no choice and a browser that asks for Ukrainian before English. Every other address shows what it says, so a link always opens what was sent.
5. **"Ти"**, short sentences, and no verb that asks whether you are a man or a woman. Names of buttons in other products stay as those products show them.

## What stays English

The lessons of the other courses, the questions of the real exam, the answers of Ask the docs, the books, the roadmap, and the Flisk bar with its product map, which comes from flisk.si. A list on a Ukrainian page marks such a link with "EN".

The practice exam is in Ukrainian since [0029](0029-the-exams-in-ukrainian.md), which also lists what is left. The questions of the real exam stay on purpose: a result must mean the same for everybody, and a translated question is a new question that has to be checked.

## Considered options

| Option | Why not |
| --- | --- |
| Keys such as `home.title` in all code | Every template and test changes, and the English becomes hard to read. |
| The same address in two languages | A link would open in the reader's language and not the sender's. Search engines would see one. |
| Machine translation when the page opens | Free models make mistakes in terms, and a wrong word in a step costs a learner an hour. |
| The browser's own translation | It works already and everybody has it. It also translates commands and button names. |

## Consequences

- Somebody who changes an English sentence has to change the Ukrainian one. `test/uk.test.js` names it. This is the price, and it is one line for one line.
- The build makes 46 more pages. They are static files, so they cost no requests to the Worker.
- A third language needs a third folder and the same rules. Its plural forms may need more than three words.
