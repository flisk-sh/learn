# 0012. Two short courses teach Docker and Tilt, only as far as a Flisk user needs

Status: Accepted (2026-12-23) for the two courses, their labs and their place in the Tools and Clouds track, because the owner asked for exactly these. Proposed for the points under "The owner must decide". Adds to [0001](0001-one-learning-site.md), [0002](0002-courses-follow-datacamp.md) and [0006](0006-every-lab-has-a-tested-solution.md).

## In short

Learn gets a Docker course (six lessons, one lab) and a Tilt course (four lessons, one lab). They teach what someone needs to start Flisk on their own computer, and nothing else. Both start with installing the tool and checking it. Every command in them was run on a real machine, and each lab has a tested solution.

## Context

- Flisk runs your app with Docker and Tilt: `flisk up` writes a Tiltfile and hands it to Tilt, and Tilt starts containers through Docker Compose ([how `flisk up` works](https://github.com/flisk-sh/flisk-cli/blob/main/docs/how-flisk-up-works.md)). Flisk 101 lab 1 says "check that Docker and Tilt are ready" and gives the learner no way to get them.
- The owner got stuck on a missing Tilt. `flisk doctor` then prints `✗ Tilt CLI not found` with the fix, but someone who has never used the tool does not know what "not on PATH" or "daemon" means.
- Docker and Tilt have their own, much larger, documentation. We cannot keep a copy of it correct, and we should not try.
- Labs 60 and 61 need the learner's own computer. A Fleet computer has no Docker or Tilt.

## Decision

1. **Learn teaches two tools it does not make,** because a Flisk user cannot get to their first running app without them. Each lesson links the vendor's page it is based on, and says what we ran ourselves.
2. **Install and check come first.** Lesson 1 of each course ends with a command that proves the tool works, and lists the usual failures.
3. **What is in.**
   - Docker: install and check, image and container, ports, volumes and logs, a small Dockerfile and Compose, what Flisk does with Docker for you, and cleaning up without harming other work.
   - Tilt: install and check, what a Tiltfile is and what live update does, how Flisk uses Tilt, reading the Tilt screen, and the common errors, with "tilt not found".
4. **What is out.** Kubernetes, Docker Swarm, registries and pushing images, multi-stage builds, networks in depth, Tilt extensions, and Docker Desktop's paid features. A learner who needs them goes to the vendor's docs, which each lesson links.
5. **Licences are quoted, not interpreted.** The Docker lesson repeats what Docker's page says about who may use Docker Desktop for free, and what OrbStack's pricing page says, and links both. It does not say which one a company should choose.
6. **Docker's daemon and the Docker CLI are told apart.** Most first-day failures are "the command exists, the engine is off". The lessons name both.
7. **The clean-up lesson names things and never prunes.** The labs delete by exact name, and every lab object starts with `learn-docker`. The lesson says that `docker system prune`, `docker volume prune --all` and `docker rmi` of images you did not make remove other projects' work, and shows how to look first (`docker system df`, `docker ps -a`).
8. **Labs 60 and 61 run on the learner's own computer** (`runs_on: own`). A test runs them on a GitHub runner like every other lab (ADR 0006). A runner has Docker, and the labs workflow now installs Tilt from the official release file after checking its hash. Lab 61's step "open the Tilt screen" cannot be tested, so it is marked `check: hand`.
9. **How the lessons stay correct.**
   - Each lesson lists its sources in the front matter, so a reviewer knows which page to compare it with.
   - The labs run on every change to them, and once a month for all labs, so a changed Docker or Tilt flag fails a test before a learner meets it.
   - The numbers in the lessons are the ones we saw (Docker 29.6.0, Compose 5.1.3, Tilt v0.37.8, Flisk 1.4.75). They say "a line such as", because versions change.
   - Where Flisk's own words matter (the `flisk doctor` messages), the lessons quote Flisk's source and the troubleshooting page of flisk-sh/flisk-cli. The one thing we could not reproduce is the message for an engine that is off, because the Docker engine on the test Mac was in use by other work. The lesson says that.

## Considered options

- **Link to the vendors' tutorials only.** Rejected: they are long, they cover Kubernetes first (Tilt's install page lists a Kubernetes cluster as a requirement, Flisk does not use one), and they do not tell the learner what to do after `flisk doctor` fails.
- **One course for both.** Rejected: Docker is useful without Tilt, and the owner asked for two.
- **A lab that uses Flisk itself.** Rejected for now: a Flisk stack starts ports 80 and 443 or their fall-backs, a database and a gateway, and uses several minutes and gigabytes. A lab about two tools should not depend on a third.
- **A Tilt lab with Kubernetes or Docker builds and `live_update`.** Rejected: it needs a cluster or a registry the learner does not have. Lab 61 uses `local_resource`, which needs neither, and the lesson explains `live_update` with a sample the learner reads.
- **Recommend one Docker engine.** Rejected: Flisk's own `flisk doctor` accepts Docker Desktop, OrbStack, Colima and Kiri, and the choice depends on the learner's licence situation.

## Consequences

Good: a new Flisk user can go from a bare Mac to a green `flisk doctor`. The common failures have a page. The labs are tested.

Bad: we describe two products that change often, so the lessons will go out of date. The monthly lab run catches changed commands, not changed pictures or changed licence wording. Someone must re-read the licence paragraph in lesson 1 of the Docker course when Docker or OrbStack change their terms.

## The owner must decide

- **Lesson 101/01 "Check your machine" is synced from flisk-cli.** It should link to these courses where it says "Docker daemon is not running" and "Tilt". Learn cannot edit it. The wording to add upstream is in the pull request description.
- **Labs workflow.** The change to `.github/workflows/labs.yml` that installs Tilt belongs to whoever owns that file. It adds one conditional step.
