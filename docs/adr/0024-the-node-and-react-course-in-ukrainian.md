# 0024. The Node and React course in Ukrainian

Status: Accepted (2026-12-25, by the owner). Builds on [0023](0023-learn-in-ukrainian.md) and [0021](0021-the-learner-sets-everything-up.md).

## In short

- All 9 lessons and 6 labs of `node-react` can be read in Ukrainian. It is the first course with this. "Your first program" followed on 2026-12-25 by the same rules ([0029](0029-the-exams-in-ukrainian.md)), and `claude-projects` on 2026-12-27, where the text after a block of code says in Ukrainian what the block says, because those blocks are requests to Claude and not code.
- The code and the commands come from the English file, so both languages build exactly the same app.
- A translation names the English version it was made from. When the English changes, a test says so.

## Context

The course has the longest texts on the site, and a mistake there costs the most. Two copies of a lesson drift apart: somebody fixes a line of code in one and forgets the other. A learner then has an app that does not pass the check.

## Decision

1. **`content/uk/lessons/node-react/<lesson>.md`** has the title and the text. In the place of each block of code stands `<<1>>`, `<<2>>` and so on. The build puts the English block there and stops when one is missing, repeated or moved.
2. **`content/uk/labs/<lab>.yaml`** has the words of the steps. The commands, checks and solutions are only in the English lab.
3. **`of:`** in both is the start of the hash of the English file. `test/uk.test.js` fails when it no longer fits, and says which file to read again.
4. **The app stays English**: its page, its comments in the code, its README and the branch names. An interviewer anywhere can read it. The last lesson says why.
5. **Progress is one.** Lessons and steps have the same ids in both languages, so a learner can change the language in the middle.
6. **Buttons keep the words the learner sees.** Ship, Analytics and GitHub are in English, so "Deploy" and "Add website" stay. Platform can be Ukrainian, so its buttons are named in Ukrainian.

## Considered options

| Option | Why not |
| --- | --- |
| A second course, `node-react-uk` | Two progresses, two certificates and two copies of the code. |
| Whole lessons with the code copied in | The copies drift. This is what `<<1>>` prevents. |
| Translate all courses now | 6 more courses, and nobody has read one in Ukrainian yet. This one shows whether it helps. |

## Consequences

- Whoever changes a lesson of this course changes two files, or the tests stay red.
- Another course is translated by adding files. The page then appears by itself, and its "EN" mark goes away.
- The labs take their hints for a failed step from the server, in English. The browser translates them (0023, 3).
