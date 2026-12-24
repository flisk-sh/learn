# 0002. Learn uses DataCamp's page structure with Flisk's own look

Status: Accepted (2026-12-22). Builds on [0001](0001-one-learning-site.md).

## In short

Learn gets the same pages, the same order of blocks and the same sizes as DataCamp. The logo, name, colours, font, pictures and words are Flisk's.

![The home page: a dark first screen, then a grid of course cards](0002-home.png)

![The course page: outline on the left, what you need and practice questions on the right](0002-course.png)

The site itself is built from [`src/site.js`](../../src/site.js), [`web/app.css`](../../web/app.css) and [`web/app.js`](../../web/app.js).

## Context

Learn today is one page in the look of a chat, with a switch between Learn, Practice and Exam. A visitor cannot see which courses exist, how long they take, or what comes next. The owner asked for DataCamp's design, exactly.

DataCamp's public pages were read in Chrome on 2026-12-22: home, course list, course, track, certification and one exercise. The signed-in lesson screen was not seen, because it needs an account.

## Decision

### Same as DataCamp

| DataCamp page | Its blocks, in order | On Learn |
| --- | --- | --- |
| Home | Dark first screen with one promise and a sign-up card; tabs; course cards | The same. The card says "Start free with GitHub" and can be skipped. Three steps (read, do, prove) stand where the tabs are, and the product map follows the courses |
| Course | Path; kind label; title; level and date; summary; start button; tags. Then what you will learn, prerequisites and a numbered outline, beside a column with tracks and resources | The same |
| Track | The course page's top, then its courses joined by a dotted line | Two groups on the home page, Flisk Ecosystem and AI Engineering. No page of their own yet |
| Exercise | Instructions, code, a run button | Task and explanation on the left, terminal on the right, a check button under each step |
| Certification | Promise, enrol button, why it counts, list of exams, questions | The same, for [Flisk Foundations](0003-flisk-certification.md) |
| Statement of accomplishment | A badge when a course is done | Later: a badge from `badges.flisk.si`. Today a course shows "Finished" |

Sizes measured on the course page: content 1140 px wide; main column 756 px, side column 360 px, 24 px between them; title 48/60 px at weight 800; section title 18 px at weight 700; body 16/24 px; buttons 48 px high; card corners 4 px.

### Different from DataCamp

| Not copied | Learn uses | Why |
| --- | --- | --- |
| Logo and name | Flisk's | They are DataCamp's trademarks |
| Navy `#05192D` with bright green | Flisk ink `#04120A` and Flisk green `#22C55E` | The two colours together are how people recognise DataCamp |
| Studio Feixen Sans | Flisk Sans (was Figtree) | Theirs is a paid font. Every Flisk site now uses Flisk Sans |
| Pictures, badge shape and text | Our own | Copyright |
| Ratings, learner counts, company logos | Left out | We have no such numbers, and we do not invent any |
| Sale banner and countdown, "For Business" | Left out | Learn is free |
| Account needed to start | Not needed to read or to take a practice exam | Fewer steps before the first lab |

A page that looked exactly like DataCamp, colours and logo included, could make a visitor think it is DataCamp. That is the line this ADR does not cross.

## Considered options

- **An exact copy.** Rejected for the reasons above.
- **Keep the chat look and add a catalog.** Rejected: the course page is the part that is missing.
- **Buy or install a course platform.** Rejected: our labs already run on Fleet and are checked by exit code, which such a platform would not do without the same work.

## Consequences

Good: people who have used DataCamp know where things are. Every page can be a static file (0001).

Bad: Learn no longer looks like chat.flisk.si. The question box moves from the first screen to its own page, Ask.
