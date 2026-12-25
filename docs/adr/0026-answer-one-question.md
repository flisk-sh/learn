# 0026. A page that answers one question people search for

Status: Proposed (2026-12-25). It counts when the owner puts the first page live.

## In short

`/guides/<slug>` answers one question that developers type into a search engine, completely and on one page, in English and Ukrainian. Below the answer it names the course that goes on from there. The first is [How to serve a React app from an Express server](../../content/guides/serve-react-from-express.md).

## Context

- The course Node and React has almost no visitors, and there is no money for ads. A course page answers no question that somebody types.
- Lessons do contain answers, but in the middle of a project, after four other lessons.

## Decision

1. **The answer comes first and is whole.** Nobody has to open the course or sign in to use it.
2. **Every file and command was run**, and the page says when. The errors in its table were made on purpose and seen, or come from the documentation it names.
3. **A question only when a course answers it well.** The first one was picked because a whole lesson is about it, and the reader is somebody who builds with Node and React.
4. **Both languages have the same code**, with the marks of [0024](0024-the-node-and-react-course-in-ukrainian.md).
5. **The course page links to its guides**, so that readers and search engines find them.

## Considered options

| Option | Why not |
| --- | --- |
| Change the title of the lesson | The lesson needs the files of the lessons before it, so it does not answer a stranger. |
| Many short pages made from one template | They would say little, and search engines treat them as spam. |
| A blog post on another site | dev.to does not allow an article that promotes a course. |

## Consequences

- Versions get old. Whoever changes Express, React or Vite in the course runs the page again too.
- If a page has no visits from search after three months, take it down or change its question. Analytics shows them under Top pages and Sources.
