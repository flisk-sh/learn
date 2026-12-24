# 0017. Courses are sold as career paths, and one starts from zero

Status: Accepted (2026-12-24). The owner asked for better packaging, for people who want to change profession. Adds to [0002](0002-courses-follow-datacamp.md) and [0011](0011-one-path-from-course-to-book.md).

## Context

The home page was a grid of 15 courses. A visitor had to know the product names to choose, and every course assumed that the reader could already use a terminal. A builder or a lawyer had nowhere to start.

## Decision

1. **Three paths** in `content/courses.yaml`, each with who it is for, what the learner has at the end, and courses in order. Each has its own page under `/paths/`.
2. **One course from zero**, *Your first program*: four lessons and lab 80. It is the first action on the home page.
3. **Covers.** Each course card has a colour for its track and a large icon. Docker, Tilt, Workers, sandboxes and the first program get their own drawings. No vendor logo (0013).
4. **Promises stay true.** A path says what the learner makes, never that they will get a job.

## Consequences

Good: a visitor picks by who they are. Bad: the zero course is short, and takes a learner to one small page, not to a profession. Longer beginner material is the next thing to write if people finish it.
