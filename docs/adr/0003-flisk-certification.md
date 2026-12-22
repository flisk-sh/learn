# 0003. Flisk certification: a free exam on the whole ecosystem

Status: Accepted (2026-12-22). Builds on [0001](0001-one-learning-site.md) and [0002](0002-courses-follow-datacamp.md). Its "Steps" table is replaced by [0007](0007-exam-without-the-invitation.md) once that is accepted.

## In short

Flisk gets a certification built like AWS's, and practice exams built like Tutorials Dojo's.

| | **Flisk Foundations** (build first) | **Flisk Builder** (build second) |
| --- | --- | --- |
| Proves | You know which product does what, and the rules | You can do the work |
| Format | 40 questions, 60 minutes | 4 tasks on a computer, 90 minutes |
| Pass | 70% | 3 of 4 tasks |
| Like | AWS Cloud Practitioner | Kubernetes CKA |
| Price | Free | Free; the computer is on your own provider account |

The first group is the top 10 people on [badges.flisk.si](https://badges.flisk.si). The first [20 practice questions](../../content/exam/foundations-practice-1.json) are written, each with an explanation and a source, and they are at [learn.flisk.si/exam](https://learn.flisk.si/exam).

## Context

### Who it is for

On 2026-12-21 the top 10 contributors had 1,571 merged pull requests between them. This is where those were, by area:

| Area | Of the 10, how many have merged something there |
| --- | --- |
| Run an app locally (CLI, import, export, FliskOS) | 10 |
| Publish and get found (Pages, Ship, Citable, README Score, Grow, Ranker, README Diagram) | 6 |
| Agents, computers and models (Chat, Fleet, Inference, Code, Jobs, Bot, Run My Agents, Host) | 5 |
| Change things safely (GEL, Cilytics, Secrets, Traces, Analytics, shared CI) | 4 |
| Sign-in and connections (Login, Connectors, Account) | 3 |

Three of the ten have worked in one area only, and three more in two. A merged pull request shows that someone touched a product, not how well they know it, so the first step is a test and not a course.

### What we took from others

| From | What | Used here |
| --- | --- | --- |
| [AWS exam guides](https://d1.awsstatic.com/training-and-certification/docs-cloud-practitioner/AWS-Certified-Cloud-Practitioner_Exam-Guide.pdf) | A public guide with weighted areas. One right answer of four, or two or more of five. No penalty for guessing | Yes, with four options for both kinds |
| AWS | 15 of the 65 questions are unscored trials, and scores are scaled | No. That needs far more candidates than ten |
| [Tutorials Dojo](https://portal.tutorialsdojo.com/courses/aws-certified-solutions-architect-associate-practice-exams/) | Timed, review, by-section and by-topic modes; a reason and a link for every answer | Timed, review and by-area |
| [Kubernetes CKA](https://www.cncf.io/training/certification/cka/) | Tasks at a command line in place of questions | For Builder |

## Decision

### 1. Foundations: what is in it

| Area | Share | Questions |
| --- | --- | --- |
| Run an app locally | 30% | 12 |
| Agents, computers and models | 25% | 10 |
| Publish and get found | 20% | 8 |
| Change things safely | 15% | 6 |
| Sign-in and connections | 10% | 4 |

Questions describe a situation and ask what to do. They do not ask for version numbers, dates or prices. A product marked experimental on flisk.si may appear in a course, never in the exam.

### 2. The way through

1. **Find out.** Take the 20-question practice exam. No sign-in.
2. **Study what you missed.** The result shows a score per area and links to the lessons for the weak ones. Someone who scores 70% in an area skips it.
3. **Practise.** *Review* mode explains each answer at once. *Timed* mode explains at the end. *By area* asks about one area.
4. **Take the exam.** Sign in with GitHub.
5. **Show it.** If the person says yes, their page on badges.flisk.si gets a badge.

### 3. Two sets of questions

- **Practice questions are public**, in this repository. Anyone can add one by pull request. They are graded in the browser, so they work when the shared daily limit is used up.
- **Exam questions are private**, in a private repository, and bundled into the Worker at deploy. Answers never reach the browser. The set needs 120 questions, three times one exam, so that two attempts differ.
- **Every question names its source page.** A weekly job compares those pages with the version the question was written from, and takes a question out of the exam when its source has changed until someone checks it. Without this, the exam would soon be teaching old facts.
- A model may draft a question. A person approves each one.

### 4. Rules

| Rule | Value | Why |
| --- | --- | --- |
| Retake | After 3 days, with other questions | Time to study; AWS asks for 14 days |
| Valid for | 12 months | The products change fast; AWS uses 3 years |
| Supervision | None. Docs may be open | We cannot check, so the certificate says "open book, not supervised" |
| Kept per attempt | GitHub login, date, exam version, score per area | Shown to that person only. A pass is public only if they choose |
| Contributing | Never needs a certificate | It is a way to learn, not a gate |

### 5. Builder

Four tasks, each checked by a command's result, as the labs already are. Fleet computers have no Docker or Tilt, so tasks use what runs without them: start an app from `command` services, find and fix a broken `service.json`, publish a page, and get a pull request past GEL. It is built only after five of the ten have taken Foundations.

## Considered options

- **One exam per product.** Rejected: there are over 40 products, and the goal is to see how they fit.
- **Hands-on only.** Better proof, but each attempt needs a computer and a provider key. That is a high first step.
- **Public exam questions.** Rejected: the people we test are the people who read the repository.
- **A paid exam platform with supervision.** Rejected: cost, and nobody needs that level of proof here.

## Steps

| # | Step | Done when |
| --- | --- | --- |
| 1 | Publish the exam guide and practice exam 1 | Anyone can take it and see a score per area |
| 2 | Invite the ten | Five have done practice exam 1; its results decide which lessons come first |
| 3 | Write the lessons for the weakest areas | Each area has a course of at most 30 minutes |
| 4 | Write 120 exam questions and the weekly source check | Every question approved by a person |
| 5 | Open Foundations | The first person passes and the badge shows |
| 6 | Decide on Builder | Five of the ten have taken Foundations |

**We will know it worked** when, within 60 days of opening, five of the ten have passed and three of them have merged a pull request in an area that was new to them.

## Consequences

Good: contributors see the whole ecosystem, and can prove it. Writing the questions also shows where our own docs are unclear.

Bad: 120 questions are real work to write and to keep right. An open-book exam proves less than a supervised one. The exam itself needs the Worker, so it closes when the daily limit is used up; an attempt under way keeps its answers in the browser and can be sent later.
