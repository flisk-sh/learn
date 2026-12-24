# 0022. A certificate for a working app, checked by Learn

Status: Accepted (2026-12-24, by the owner). Changes one line of [0014](0014-badges-people-can-share.md): a course can now lead to something people can share, when a server has seen the work. Storage is that of [0009](0009-exam-storage-without-a-database.md).

## In short

- The course `node-react` ends with a certificate, **Node.js and React on Flisk**. The learner presses **Check my app**, and Learn's own server opens the learner's repository and live app and checks six lines.
- It uses the badge that exists: the same storage, Make public, status call, page on badges.flisk.si and LinkedIn buttons.
- It says what it proves: this GitHub account controls a working app with these parts. It was not supervised, and help from AI was allowed.

## Context

0014 refused course badges, because progress sits in the learner's browser and anyone can type it. It asked for a fact that a server has seen. An app that is online, with settings only its owner can change, is such a fact.

## Decision

### 1. What is checked

The learner types the name of the repository. Whose it is comes from the sign-in, never from the request.

| Line | Passes when |
| --- | --- |
| Your repository | `package.json` of `<login>/<repo>` on GitHub has react and a start script |
| Your app is live | The front page at `<repo>-<login>.app.flisk.si` answers 200 |
| Your own code | `GET /api/learn` answers with this person's `LEARN_CODE` |
| The list of jobs | `GET /api/jobs` answers with a JSON array |
| The password | `POST /api/jobs` without a password answers 401 |
| Flisk Analytics | The page, as it is sent, has the analytics tag for this very address |

Each line says "done" or the exact thing to fix. An app that Ship is waking up gets "try again in a minute".

### 2. `LEARN_CODE`: why an app belongs to a person

It is 20 characters of HMAC-SHA256 with `SESSION_SECRET` over `learn-code:v1:<course>:<GitHub number>`. Learn shows it to the signed-in person, who saves it as a secret in Ship. Nothing is stored and no new secret is needed.

- **Everybody can read it on the app. That is fine.** It counts only for the person it was made for, signed in, at an address made from their own login. A person who copies Ada's code into his app gets nothing, because Learn wants his code there.
- **It opens nothing else.** The session cookie is signed with the same key, but a cookie's text never has a `:`, and the code is cut to 100 bits. It gives no new way to guess the key: every signed-in person already holds a cookie signed with it.
- **Two repositories can have one address**: `a-b` of `c`, and `a` of `b-c`. A long name can also cut the owner off. Ship gives the address to the first project and another name to the next, so an address has one owner at a time. Only the person whose code that app has gets the certificate.
- **A second address.** If Ship had to give an app another name, Learn does not find it. The line says to rename the repository. Learn never takes an address from the learner.
- **What it does not stop:** somebody who deploys another person's code as his own, or lets a friend do it. Learn also does not compare the app with the repository: Ship can deploy any public repository. The page says so. The repository is linked, so a reader can look.

### 3. How Learn opens the app

- **By a service binding to Ship** (`SHIP`), whose Worker serves `*.app.flisk.si`. A Worker's `fetch()` to another host of its own zone does not reach the Worker there. Learn sends no key and no name: a visitor gets the same answers, so this is not a call between services in the sense of flisk-sh/connectors.
- **Two addresses only**: one file on raw.githubusercontent.com and the app's own host, built by the same rule as Ship's `slugFor()`. Redirects are not followed. An answer is read up to 300 KB and for 10 seconds, the front page for 20.
- The first request looks like a person opening the page, which wakes a sleeping app (Ship ADR 0014). It is the owner's own app, and the owner pressed the button.
- The `POST` has the body `{}`, so an app that forgets the password saves nothing because of us.

### 4. Limits

A check is one request to Learn and one to four to Ship, from the 100,000 a day that all Flisk sites share. One person can check **10 times an hour**, counted in their Durable Object; an app that is waking up needs a few. Everyone together can check **300 times a day**, which is at most about 1,500 requests. That count is kept in Cloudflare's cache, one for each data centre, so it is a brake and not an exact number. The panel asks the server only when it comes into view.

### 5. It does not end

A Foundations badge ends after 12 months because the products change and knowledge gets old. This certificate says that on one day an app worked. That stays true, also when the app is gone. So the page shows the day of the check and no end date. One person has one certificate for a course; deleting it allows a new one.

### 6. What is public

Nothing, until the person presses **Make public**. Then: GitHub name and number, certificate name, day of the check, repository, address of the app, version of the check and the certificate code. **Delete my results** on the exam page takes the page down first, then deletes it, as for the exam.

In `/api/badges/public.json` certificates have a list of their own, `certificates`, left out when it is empty. A build of badges.flisk.si from before this change stops at a row without `validUntil`, and it reads only `badges`. So Learn and badges can be merged in any order.

### 7. The picture

A person gets a picture with their name for a LinkedIn post, 2400 x 1254. The browser draws it on a canvas; it is sent nowhere and needs no package. So a person can post on the same day, while the page on badges.flisk.si takes a few hours. The suggested texts, in English and Ukrainian, are about the person's work first, name Flisk with a link, and can be changed.

## Considered options

| Option | Good | Bad |
| --- | --- | --- |
| **Learn opens the live app (chosen)** | A fact that a server saw, about real work | Depends on Ship; an app may be asleep |
| Ask Ship or Analytics about the person's project | Knows more, such as visits | Calls between services with keys, and an ADR in connectors first. A visitor's view is enough |
| "I finished the course" | Easy | 0014: nobody can believe it |
| Lab steps on a Fleet computer | Seen by the server | Commands, not an app; nothing to show an employer |
| Check that an event reached Analytics | Proves the last step | Analytics Engine's free reads are limited and shared. The course shows the learner his own event |
| A person reviews each app | Best proof | Nobody has the time |

## Consequences

Good: somebody who looks for a job has a live app, public code and a certificate a stranger can check in one click. The page links to the course, so a visitor can start too.

Bad:
- If Ship changes how it names an app or its waking page, this check must follow. `test/certificate.test.js` holds Ship's examples.
- When `SESSION_SECRET` changes, everybody gets a new `LEARN_CODE`. Certificates stay; somebody halfway copies the code again.
- The app may be gone when an employer opens it. The page says what was checked and when.
