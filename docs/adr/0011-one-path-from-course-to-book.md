# 0011. One path from course to book, in three categories

Status: Accepted (2026-12-23) for the path, the categories and the book references: the owner asked for exactly these. Builds on [0002](0002-courses-follow-datacamp.md) and [0005](0005-two-longer-books.md). The mapping of topics to pages (below) is ours and is checked by the build, not by the owner.

## In short

A visitor sees a few categories of courses and one path: **course, lab, exam, book**. The book is for preparing. A course and an exam area name the exact handbook page that explains a topic, as "Read in the handbook: Extended Edition, page 7", and the books page names the courses and exam areas each book helps with.

## Context

Learn had two groups of courses on one long home page, three PDFs that were only linked from the footer, and a result page that sent a weak learner to a course but never to the page of a book. The books were written to be read in pieces (ADR 5), and nothing sent anybody to a piece. More courses are coming (Docker, Tilt, Cloudflare, sandboxes, Flisk Platform), so the home page needs a way to stay readable.

## Decision

### Categories

Three tracks, in `content/courses.yaml`:

| Track | Title | For |
| --- | --- | --- |
| `ecosystem` | Flisk Ecosystem | Which product does what. Prepares for the exam |
| `tools` | Tools and Clouds | Docker, Tilt, Cloudflare, sandboxes |
| `ai` | AI Engineering | Labs from a first model call to a delivered assistant |

The list stays at three on purpose: a visitor picks from a short list or not at all.

- **A new course gets its category by its subject.** If it is about a product of the ecosystem, it goes to `ecosystem`. If it teaches a tool Flisk runs on or next to, it goes to `tools`. If it is about building with a model, it goes to `ai`. A fourth track needs its own ADR.
- **A track with no courses is not shown**, neither as a card nor as a section. `tools` is in the file now and appears when its first course arrives.
- The home page shows one card for each track (title and number of courses). The cards are plain `#anchor` links to the track's section, so they work without JavaScript. Each track is still a section of the home page; ADR 2's "no page of their own yet" holds.

### The path, and what each step hands to the next

| Step | The learner reads or does | Hands to the next step |
| --- | --- | --- |
| 1 Course | Short lessons | A list of what to try: the course's first lab |
| 2 Lab | A task checked by a command | A skill that is proved, not claimed: the exam area of the course |
| 3 Exam | Practice questions; the real exam | The weak areas, each with its course and its book pages |
| 4 Book | The page that explains the topic | A way back: the books page names the courses and areas that use it |

A small strip of four steps on course, lesson, exam, certification and books pages shows where the learner is (`aria-current`). A step that does not exist for a course (a course with no lab yet) is shown, but not as a link. **Since 2026-12-28** the strip has no numbers, because test learners read 1 to 4 as an order that they had to follow, and a course that is not in the exam does not show "Exam". The lab screen has no strip: it is a separate screen with its own owner and it stays as it is.

The header gets one link, **Books** (Courses, Labs, Exam, Books, Ask). At 375 px wide it fits on one row of the existing wrapping header; an end-to-end test checks it.

### Book references

A course, a lesson (in its front matter) or an exam area carries a list:

```yaml
book: [{ book: extended, page: 7 }, { book: products, page: 10 }]
```

`books:` in `courses.yaml` lists the three PDFs with `id` (`handbook`, `extended`, `products`), `file`, `pages` and `cover`. Exam areas are in `exam_areas:`; the exam file itself is not touched.

**Which page number is shown.** The one printed on the page, which is also the one in each book's contents and in the Product Guide's A to Z list. The cover has no number, so page 1 is the second page of the PDF. The link is made from the printed number plus `cover`, so printed page 7 links to `#page=8`, and the text says "page 7". This is what a reader holding the paper or looking at the page sees; a reader who types 7 into a PDF viewer would land one page early, so the books page says it in one sentence.

**What keeps it correct.**

- The build stops, with the course or area named, when a book id is unknown or a page is not between 1 and the book's `pages`. The same for a lesson.
- A test compares `pages + cover` with the number of pages in the real PDF, so a book that grows or shrinks fails the tests until `courses.yaml` is updated.
- The links are generated, never typed. When a book changes its page numbers, the change is a new number in `courses.yaml` and nothing else; if the book gets longer in the middle, every reference after the change must be checked by hand, because no program can tell that page 7 used to explain the same thing. The pull request that changes a book (ADR 5, point 8) must also check the references that name it. Each reference was checked on 2026-12-23 against the text of the PDF page.
- Not done: a test that the page *says* what the course claims. It would need a keyword for each reference, and the keywords would go stale in the same way.

### What each course and area points to

Run: Extended 5 (running an app locally; area adds 6, Docker or not), Product Guide 8 (Flisk CLI). Agents: Extended 7 and 8, Product Guide 10 (Fleet). Publish: Extended 9 and 10, Product Guide 12 (Pages). Change: Extended 11 and 12, Product Guide 17 (GEL). Identity: Extended 13, Product Guide 11 (Login and Connectors). The short Handbook is named where it has a page that fits (the whole ecosystem for Run, from a change to a live site for Change); it is the book for reading from start to end, not for looking up.

### The books page

`/books` shows the three covers, who each book is for, what it holds, the PDF, and two lists made from the references: the courses and the exam areas that name it, with the page. It is in the sitemap, `llms.txt` and the end-to-end checks. Security headers are set for every path, so no list needs a change.

### The practice exam result

A weak area links to its course and to each of its book pages. The real exam result does the same. The book links come from `exam.json`, which the build fills from `exam_areas`; the 120 questions are not touched.

## Considered options

- **A page for each track.** Rejected for now: three anchors on one page are enough while a track has a handful of courses.
- **Page numbers as PDF pages.** Rejected: they differ from the printed number and from the contents, and the first book printed is the one a reader will check against.
- **Named destinations or chapter anchors instead of numbers.** Rejected: the PDFs are made by print, with no destinations to point at; page numbers are all they have.
- **A "Books" link only in the footer.** Rejected: the book is step four of the path.
- **Short names for a fourth track ("Security", "Data").** Not now; none has a course.

## Consequences

Good: the path is the same on every page, a weak area leads to the one page to read, and a book that changes breaks the build instead of a link.

Bad: a book edit that moves pages needs a person to re-check each reference. The header has five links, one more than before.

The owner must decide: whether the third category should stay named "Tools and Clouds" (the coordinator's brief gave this name), and whether the real exam's result page should show the book pages too (it does).
