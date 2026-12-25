# 0029. The exams in Ukrainian, and what else is still in English

Status: Accepted (2026-12-25, by the owner) for items 1 to 5 of the list below. Decision 4, the real exam, is not accepted, so its questions stay in English. Items 6 to 10 are not decided. It changes the part of [0023](0023-learn-in-ukrainian.md) that kept all questions in English.

## In short

- The practice exam is in Ukrainian on `/uk/exam`. The right answers come only from the English file, so the two languages cannot disagree about them.
- The real exam stays in English. The certificate depends on it. Decision 4 says how it could change.
- What else is still in English is listed here with a score, so that nobody has to look for it again.

## Context

0023 kept the questions in English, because "a result must mean the same for everybody, and a translated question is a new question that has to be checked". That is still true for the real exam. The practice exam gives no certificate, and its questions, reasons and sources are public.

A page that is Ukrainian until the moment you press "Start" is a trap: the learner meets the first English question without a warning in the button.

## Decision

1. **The practice exam.** `content/uk/exam/foundations-practice-1.yaml` has the words of each question, each option and each reason. The options stand in the order of the English file. The file cannot say which option is right: the build refuses any other field. The build also stops when a question or an option is missing, or two options are the same.
2. **What a test checks:** the right answers, their number, the area and the source are the English ones. Commands, file names, product names and numbers stand in the same option in both languages, so a swapped option shows. A changed English file makes the test fail until somebody has read the Ukrainian again (`of:`).
3. **What a test cannot check:** whether a wrong option became true, or a right one unclear. A person has to read it.
4. **The real exam, if the owner ever wants it.** The Ukrainian lives beside the English in the private repository flisk-sh/learn-exam, under the id of each question. The server still picks, shuffles and grades by place and never by text, so grading does not change. The learner chooses the language before Start, and sees the English of a question with one press. Each question is used only after a person has approved it. The result does not say the language.

## What is still in English

Looked at on 2026-12-25, before items 1 to 5 were done: every page of the build, the screens of Platform with a project, and the pages of a certificate. ICE is impact, confidence and ease, 1 to 10 each, and their average.

| | What | I | C | E | ICE | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | The 20 questions of the practice exam | 7 | 9 | 9 | 8.3 | [The 20 questions](../../content/exam/foundations-practice-1.json) are English, and `/uk/exam` said so in a note above them |
| 2 | Why a deploy failed, on Platform: the last line that Ship's builder writes. The usual ones can be explained in Ukrainian above the English line | 8 | 7 | 7 | 7.3 | [Ship's own error lines](https://github.com/flisk-sh/platform/blob/main/test/deploy-reason.test.ts), 21 of them, taken from its code |
| 3 | The page for a wrong address, and for a sign-in that did not finish | 3 | 9 | 9 | 7.0 | [`message()` in src/index.js](../../src/index.js) had only English words |
| 4 | Your first program: 4 lessons and 1 lab, for people who start from zero | 8 | 6 | 6 | 6.7 | Judgement, nothing measured |
| 5 | The public page of the Foundations badge. A certificate for the course has a Ukrainian one | 4 | 8 | 7 | 6.3 | [The Badges test](https://github.com/flisk-sh/badges/pull/50) said "badges have no Ukrainian page" |
| 6 | The real exam, as in decision 4 | 6 | 6 | 4 | 5.3 | Judgement, nothing measured |
| 7 | Ask the docs: a question in Ukrainian finds nothing, because the search reads English docs | 5 | 6 | 5 | 5.3 | Judgement, nothing measured |
| 8 | The five courses that prepare for the exam: 33 lessons and 3 labs. 13 lessons are copied from flisk-cli and change there | 7 | 5 | 3 | 5.0 | Judgement, nothing measured |
| 9 | The Flisk bar with its product map, which comes from flisk.si | 4 | 6 | 4 | 4.7 | Judgement, nothing measured |
| 10 | The other courses (Platform, business, tools and clouds, AI engineering), the roadmap and the three PDF books | 4 | 4 | 2 | 3.3 | Judgement, nothing measured |

Not scored, found while item 2 was made: the advice on Platform that comes from the check services when a page opens ("Fix first: …") is probably still English. Those services write it, so it has to be translated there or explained on Platform, as in item 2.

Names of products, commands and code stay in English on purpose.

## Considered options

| Option | Why not |
| --- | --- |
| Translate the questions in the browser with a model | A wrong word in one option changes the right answer, and nobody would see it. |
| A second exam file with its own `answers` | Two lists of right answers drift apart. |
| Publish the real questions in Ukrainian now, from a model only | A certificate is worth what its questions are worth. |
| Translate all courses first | About 11,500 words for the exam courses alone. The first translated course has met very few readers so far. |

## Consequences

- Whoever changes a practice question changes two files, or the test stays red.
- Somebody can pass the practice exam in Ukrainian and then meet the real one in English. `/uk/exam/foundations` says so above the button.
