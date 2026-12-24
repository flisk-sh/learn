# 0014. Badges people can share on LinkedIn

Status: Accepted (2026-12-23). The owner accepted the design as written, with "Flisk" as plain text for the LinkedIn issuer and no LinkedIn Page. Nothing here is built yet. It builds on [0003](0003-flisk-certification.md), [0007](0007-exam-without-the-invitation.md) and [0009](0009-exam-storage-without-a-database.md), and changes one line of [0001](0001-one-learning-site.md): the arrow "who passed" from Learn to badges.flisk.si is **not** a service call.

## In short

![Flow: the person passes and presses Make public; badges.flisk.si reads a public list from Learn a few times a day and builds the page; LinkedIn links to that page; a visitor's browser asks Learn if the badge is still valid](0014-flow.svg)

- **One badge in the first version: Flisk Foundations.** It is the only thing Learn can check by itself. A course badge would rest on progress that sits in the learner's browser, so there is no course badge until a server has seen the work (part 1). *Since 2026-12-24 there is one such certificate, for a working app: [0022](0022-a-certificate-for-a-working-app.md).*
- **The page lives on badges.flisk.si**, as a static page. **Learn calls nobody.** badges.flisk.si is a static site on GitHub Pages and cannot receive a call anyway; its build reads a public list from Learn. No service token, no connectors ADR needed (part 2).
- **Private until the person presses "Make public".** "Make private" and "Delete my results" take it down. Valid 12 months, then the page says "Expired". Every page says "open book, not supervised".
- **LinkedIn:** a button opens LinkedIn's "Add to profile" form, and next to it Learn shows every field with a copy button. LinkedIn's own help says the link no longer fills the form in, so the copy buttons are the plan, not a fallback (part 5).
- **No new database, no paid service, no new dependency.** Two more kinds of data in the Durable Object that exists (part 6).
- **Open Badges 3.0 later**, not now (part 7). Credly rejected (cost, and the owner's free-only rule).

## Context

### What exists

| | State on 2026-12-23 |
| --- | --- |
| Exam | Graded on the server. A pass stores `{login, started, version, areas, right, of, passed, validUntil}` in the person's Durable Object (`src/exam.js`). `validUntil` is start plus 365 days. The record is found by GitHub number |
| Delete | `Delete my results` removes attempts, open exam and seen questions now; the date of the last exam stays until 3 days are over |
| Course progress | `learn:read` and `learn:done` in the learner's `localStorage` only (`PRIVACY.md`). The server never sees it |
| Lab checks | `/api/check` runs the lab's own command on the learner's Fleet computer and the Worker sees the exit code. Labs marked `runs_on: own` (Docker, Tilt) run on the learner's own computer, which the Worker cannot see |
| badges.flisk.si | Repo flisk-sh/badges. `build.mjs` reads GitHub's merge record and writes a static site; a workflow is scheduled for minutes 7 and 37 of every hour and publishes to GitHub Pages. A person's page is `/<login>-<id>/`. There is no Worker and no way to call it |
| Sign-in | One Flisk sign-in; the session carries GitHub name and number |
| Worker limit | Pages are static and cost no Worker request. Only `/api`, `/auth` and `/healthz` run the Worker. The Cloudflare account is near its shared free daily limit, so every new Worker route must be counted |

**Measured rebuild times (2026-12-23).** The badges workflow is scheduled for minutes 7 and 37 of every hour, but GitHub started it on 2026-12-21 at 23:47, 12-22 at 06:36, 14:37 and 20:48, and 12-23 at 01:16 and 07:48 UTC: every 5 to 8 hours. A push to that repo also builds it, but nobody can count on that. So "every 30 minutes" is the schedule, not what happens.

### What others do (read on 2026-12-23)

**DataCamp** ([statements](https://support.datacamp.com/hc/en-us/articles/360005885114), [FAQ](https://support.datacamp.com/hc/en-us/articles/360037240453-Statements-of-Accomplishment-Frequently-Asked-Questions), [certificate on LinkedIn](https://support.datacamp.com/hc/en-us/articles/4402394601623-How-to-Share-Your-DataCamp-Professional-Certificate-on-LinkedIn)):
- A finished course or track gives a statement page with a PDF and a LinkedIn icon. The icon offers "Share in a Post" or "Send as private message".
- To put it in the profile the learner adds it by hand under "Licenses and certifications": name, DataCamp as issuer, the URL of the statement as "Credential URL", and the last part of that URL as "Credential ID". DataCamp's own help says LinkedIn "no longer adds certificates automatically".
- A Professional Certificate expires two years after it is issued and the help tells the learner to enter that date.
- Not confirmed: whether a statement page is public to strangers or needs sign-in, what a stranger sees, and any verification step. The help pages are silent, and I did not sign in.

**Credly** ([privacy](https://support.credly.com/hc/en-us/articles/360021220971-How-do-I-manage-my-privacy), [LinkedIn](https://support.credly.com/hc/en-us/articles/360021221491), as shown by search; Credly's own site refused automated reading of the help pages):
- The earner accepts the badge. A badge has a public page that must be set to public before it can be shared. The earner can hide a badge, or hide the profile. The issuer can lock a badge as "restricted": visible only to the earner.
- The name of the earner cannot be hidden on a public badge. The earner cannot edit what the badge says; the issuer controls it.
- Share to LinkedIn: the earner connects LinkedIn once, then chooses "Add to profile", "Share to feed" or both. A visitor who clicks the entry on LinkedIn lands on the Credly page to verify.
- Cost: Credly's own pricing page names no price and offers a sales form only (`info.credly.com/pricing`). Third-party sites quote $750 to $6,000 a year; they disagree, so I use none of them.
- Not confirmed from Credly's site: its terms for issuers, and what the verify tab shows for badges that are not on a blockchain.

**LinkedIn: "Add to profile" is not the same as a post.**

| | Add to profile | Share a post |
| --- | --- | --- |
| What it makes | A permanent entry under "Licenses and certifications" with issuer, dates, credential ID and URL | One item in the feed, once |
| Where the words come from | The form: name, issuing organization, dates, ID, URL | The page's Open Graph tags: `og:title`, `og:description`, `og:url`, `og:image` ([LinkedIn help](https://www.linkedin.com/help/linkedin/answer/46687)) |
| Picture | LinkedIn shows the issuer's Page logo, not the badge (per Credly's help; I could not see a profile) | The `og:image`: at least 1200 x 627 px, at most 5 MB, ratio 1.91:1; under 401 px wide it shrinks to a thumbnail |
| Who can make a button | Free, but "for any company or school with a LinkedIn Page" ([LinkedIn help](https://www.linkedin.com/help/linkedin/answer/a523318)) | Anybody. The link is `https://www.linkedin.com/sharing/share-offsite/?url=<page>` (widely used; I found no LinkedIn page that documents it, so unconfirmed) |
| Fills the form in? | **No.** LinkedIn changed it. New buttons are one static link; "existing customized buttons will continue to work, but will direct to the new experience without auto-filling" | Not a form |

The old parameters, still the best-known format: `startTask=CERTIFICATION_NAME`, `name`, `organizationId` or `organizationName` (one of the two), `issueYear`, `issueMonth`, `expirationYear`, `expirationMonth`, `certUrl`, `certId`. A search result for LinkedIn's microsite says one or the other of the two organization parameters, not both. I could not open the microsite without a LinkedIn sign-in and did not test a link in a signed-in browser. So **what the link does today is unconfirmed**; part 5 is built so that it does not matter.

**Open Badges 3.0** ([1EdTech spec](https://www.imsglobal.org/spec/ob/v3p0/), read on 2026-12-23; the spec lists version 1.4.5, June 2026):
- A badge is a W3C Verifiable Credential. Two ways to sign (section 8): **VC-JWT** (the JWT has `iss`, `sub`, `jti`, `nbf`, and `exp` if there is an end date) or **Linked Data Proof** with Data Integrity.
- Algorithms: for VC-JWT, `RS256` is "a minimum"; other algorithms, EdDSA among them, "are permitted but their use limits interoperability". For a Linked Data Proof the conformance suite accepts only the EdDSA suite of Data Integrity.
- Key: the verifier fetches a public key as JWK from a URL (required) or a DID URL (allowed). The JOSE header `kid` is a URL that returns the key. How keys are made is outside the standard.
- Expiry: `validFrom` and `validUntil`; after `validUntil` "the credential is not valid".
- Revocation: the credential carries `credentialStatus` of type `BitstringStatusListEntry`; the issuer publishes a status list ([W3C Bitstring Status List](https://www.w3.org/TR/vc-bitstring-status-list/)).
- Not confirmed: whether LinkedIn reads Open Badges at all. Nothing I found says it does.

## Decision

### 1. Which badges exist

| Badge | Proves | Exists? |
| --- | --- | --- |
| **Flisk Foundations** | A GitHub account passed a 40-question exam on the whole ecosystem at 70% or more, graded by a server, from a bank of questions each approved by a person, on the date shown. The attempt is on record at Learn | **Yes, in the first version** |
| Course finished | Today nothing. Progress is in `localStorage`; anyone can type it | **No.** A badge for it would be a certificate of "I clicked Finish" |
| Track finished | The same | **No** |

What a Foundations badge does **not** prove, and the page says so in a box: it is **open book, not supervised** (0003, rule "Supervision"), so it does not show who typed the answers, and it is a test of knowing, not of doing. Builder, the hands-on exam of 0003, is the badge that can prove doing.

**What would make a course badge checkable.** Only a server-seen fact is worth a badge. Lab checks are server-seen already, because the Worker runs the check command and gets the exit code. So a later badge can be **"Labs passed: Cloudflare"** (not "course finished"): every step of every lab of that course passed, written to the person's Durable Object by `/api/check`. Three limits:
- Docker and Tilt labs are `runs_on: own`. The Worker cannot see the learner's own computer, so those courses **can never earn it**. This is an honest limit, not a gap to patch.
- A lab check proves a command exited 0 on a computer the learner controls. It is better than a click, weaker than an exam.
- Reading a lesson cannot be checked. A course with no labs gets no badge.

A track badge is then "all lab badges of the track", later still. I recommend **no course or track badge now**, and the name "Labs passed: <course>" when it is built (the owner of labs, ADR 0010, would add the server record). Decision 2 below.

Not shown on the page: the score and the score per area. Those stay private, as in 0003 and `PRIVACY.md`.

### 2. Where the badge lives, and how badges.flisk.si learns of it

The record is at **learn.flisk.si** (the Durable Object). The public page is at **badges.flisk.si**, which 0002 and 0003 already promised.

| Option | Good | Bad |
| --- | --- | --- |
| **A. badges.flisk.si reads a public list from Learn during its build (recommended)** | Learn calls nobody. No token, no key, no connectors ADR. badges.flisk.si needs no Worker; its build already runs on a schedule. Page views cost no Worker request. If Learn is down the old site stays (the rule badges already uses for its seat list) | A new page appears a few hours (sometimes longer) after "Make public", and a withdrawn page can stay up as long. Part 3 limits the harm |
| B. Learn calls badges.flisk.si with a signed token (the 0129 JWT) | A page could appear at once | badges.flisk.si is GitHub Pages: it has **no server to call**. It would need a Worker, a key pair from the rotator, a caller list, a 20-calls-an-hour limit, and an ADR in flisk-sh/connectors first. All that to save a delay of hours |
| C. Learn serves the page itself (`learn.flisk.si/badge/<code>`) | One place, live | Every view runs the Worker, and crawlers and bots reach it. The account is near the shared limit. It also leaves the badge off the person's badges.flisk.si page |
| D. Both: the page on badges.flisk.si, and a live status in Learn (A plus a small read call) | A and instant "withdrawn" for anyone who opens the page | One public route |

**Recommendation: D, which is A with one small public read.** What Learn adds:
- `GET /api/badges/public.json`: the list the build reads. Only badges whose owner pressed "Make public": `[{code, login, id, badge, passed, validUntil, version}]`. No score. About 48 calls a day (one per build).
- `GET /api/badge/<code>`: `{status: "valid" | "expired", validUntil, passed, badge}`, or 404 when the badge is private, withdrawn or never existed. CORS allows `https://badges.flisk.si`. The page's script calls it when it opens. If the call fails, the page shows "could not check" and never "valid".

Both are public reads of data the person published. No caller identity, so this is not service-to-service sign-in. I did not draft a connectors ADR, because no call between services is recommended. If the owner wants one anyway, or chooses B, one is needed first (decision 3).

### 3. Rules

| Rule | Value |
| --- | --- |
| Public | **Only when the person presses "Make public"**, after a line that says exactly what becomes public: GitHub name, badge name, pass date, valid-until date, exam version, credential code. The default is private. A pass that is never published appears nowhere |
| Make private | One button. Removes the badge from the list and from the status call at once; the page leaves badges.flisk.si at the next build |
| Delete my results | Removes the badge from the list first; if that fails, nothing is deleted and the person is told. Then the existing delete runs. Learn forgets at once. **Static copies:** badges.flisk.si for a few hours, sometimes longer, plus GitHub Pages' cache, and LinkedIn's cache of the preview, which Flisk cannot clear. `PRIVACY.md` says it. A person who opens the page in that time sees "withdrawn", because of the live status call |
| Valid | 12 months from the exam start, as 0003 and the code. Afterwards the page says "Expired on <date>" and stays; an expired badge is true history, not a lie. A new pass gives a new code |
| Retake | A new pass makes a new badge. The old one stays until it expires or is withdrawn |
| Name changes | The identity is the GitHub **number**. The page shows the login stored at the person's last sign-in at Learn, updated when they sign in and the list differs. The credential address is `/learn/<code>/`, with no login in it, so a new name breaks no link on LinkedIn. The person's page on badges (`/<login>-<id>/`) is rebuilt under the new name and lists the badge |
| Revoke | The owner can remove a row from the list by hand (an exam found to be leaked, a person who cheated). It becomes "withdrawn" like a delete |
| Stranger verifies | (1) The page is on a Flisk domain and the address contains the code. (2) The page's status line comes live from learn.flisk.si, not from the build. (3) The page links to the GitHub account, so a viewer compares it with the profile that links to it. (4) `GET /api/badge/<code>` gives the same as JSON. **Limit, stated on the page:** this shows that a GitHub account passed, not that the LinkedIn profile belongs to that account. Anyone can paste a link. Credly and DataCamp have the same limit |
| "Open book, not supervised" | On the page, in the box under the facts. In the text Learn suggests for a LinkedIn post. Not in the title of the LinkedIn entry, which stays "Flisk Foundations" (decision 5) |

### 4. The public page and its preview image

Pages: `https://badges.flisk.si/learn/<code>/`, built by `build.mjs` from the list. Also a "Learn" section on the person's own page.

![The badge, drawn by us, also used as the preview image](0014-badge.svg)

![The public page: badge, who, dates, code, the box "what this shows and what it does not", two buttons](0014-page.svg)

- **Preview image:** one fixed PNG per badge kind, 1200 x 627 px, made once from `0014-badge.svg` (`rsvg-convert` does it) and kept in the badges repo. It carries **no name**. So the build draws no image and needs no new dependency, and the preview is the same for everyone, as LinkedIn's rule (at least 1200 x 627, under 5 MB) wants.
- **Tags on the page:** `og:title` = "ada-example passed Flisk Foundations", `og:description` = "Open book, not supervised. Passed 23 Dec 2026, valid until 23 Dec 2027.", `og:url`, `og:image`, `og:type` = `website`. The name and dates are in text, because the picture is the same for everyone.
- The status line fills in from Learn. Without JavaScript the page shows the build's data with the words "as of <build time>".
- No cookies, no analytics beyond what the Flisk bar does on other pages. The only request to Learn is the status call.
- Art and words are our own. Nothing is copied from DataCamp or Credly.

### 5. The LinkedIn link, and the name of the issuer

Learn's share panel on the exam result shows, after "Make public":

1. **Add to LinkedIn profile**, which opens the link below, and next to it every field with a **Copy** button: Name, Issuing organization, Issue date, Expiration date, Credential ID, Credential URL. LinkedIn says the link does not fill the form, so the copy buttons are the main path, as DataCamp's help does it by hand. If the link does fill it, it is a bonus.
2. **Post on LinkedIn**, which opens `share-offsite` with the page address and shows suggested text to copy.
3. Until the page answers 200, the panel says "Your page is being published. This takes a few hours, sometimes longer." Step 3 shows this as words and a Check now button, and does not grey the buttons: a browser can read GitHub Pages' answer (it sends `access-control-allow-origin: *`, also on a 404), so one request when the panel shows, and one for each press of Check now, tells 200 from 404, with no timer and no Worker request

The link, with one example filled in (fictional person `ada-example`, passed 2026-12-23):

```
https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=Flisk%20Foundations&organizationName=Flisk&issueYear=2026&issueMonth=12&expirationYear=2027&expirationMonth=12&certUrl=https%3A%2F%2Fbadges.flisk.si%2Flearn%2FK7QF3M9XH2TD%2F&certId=K7QF3M9XH2TD
```

| Parameter | Value |
| --- | --- |
| `startTask` | `CERTIFICATION_NAME` |
| `name` | `Flisk Foundations` |
| `organizationName` | `Flisk`. Not `organizationId`, because Flisk has no LinkedIn Page we know of (below) |
| `issueYear`, `issueMonth` | pass date |
| `expirationYear`, `expirationMonth` | `validUntil`, 12 months later |
| `certUrl` | the page address, URL-encoded |
| `certId` | the credential code |

Status of this link: the parameter names come from LinkedIn's Add to Profile documentation as search found it; not tested while signed in to LinkedIn; per LinkedIn's help it probably opens an empty form. The step "test it once with a real account" is in the plan.

**Which organization name.** The official button needs a LinkedIn Page, and "Flisk" is an open-source GitHub organization, not a company (and the owner does not want to name an entity). A search on 2026-12-23 found no Flisk LinkedIn Page; I could not tell whether one exists that the search missed.
- **Without a Page:** the person types or pastes "Flisk" as the issuing organization. LinkedIn accepts text, with no logo and no link to a Page. That works today.
- **With a Page:** LinkedIn can show a logo, and `organizationId` can be used. A Page for an organization that is not a company is the owner's decision, and says something to the world about what Flisk is.

Recommendation: write **Flisk** as plain text now, and let the owner decide on a Page separately (decision 4). Say "Flisk", not "Flisk Learn" and not a legal name.

### 6. Storage and the free limit

No new database and no new binding. Both uses are in the Durable Object class that exists (`ExamRecord`), so there is no migration.

| Where | What | New |
| --- | --- | --- |
| Person's object, on a pass | `badge: {code, public: false}` inside the attempt. The code is 12 characters of random Crockford base32 (60 bits), made on the server | a field |
| Object named `public` (like `count` today) | One key `b:<code>` per public badge: `{id, login, badge, passed, validUntil, version}`. List by prefix | a name |
| `PRIVACY.md` and its test | "The public badge" row: what is public, until when, how to withdraw, the rebuild-delay and LinkedIn-cache notes | text |

Free-limit count, with every route that runs the Worker:

| Route | Calls | Note |
| --- | --- | --- |
| `GET /api/badges/public.json` | 48 a day | one per build; the badges build is the only caller |
| `GET /api/badge/<code>` | one per page view that runs scripts | tens to hundreds a day at first. Each is one Worker call and one Durable Object call. Browsers only; crawlers that do not run scripts never call it |
| `POST` make public, make private | a few a day | |
| Page, image, builds | 0 | static on GitHub Pages |

The status call is the only one that grows with visitors. If it ever matters, answer it from the Workers cache for 60 seconds; it would then cost one call a minute per page at most. The first step measures it. I did not measure anything; these are counts of routes, not of traffic.

### 7. Open Badges 3.0: later

Not now, and not never.
- **Why not now:** LinkedIn does not read it (nothing found says so). It needs a signing key and its secret, held by the Learn Worker, rotated by flisk-sh/secrets: a new kind of secret, which is the auth design the owner wants in an ADR in flisk-sh/connectors first. It needs a published key URL, a status list for revocation, and a choice of algorithm: `RS256` is the standard's minimum for VC-JWT and our keys are Ed25519, so either an RSA key or a Linked Data Proof with the EdDSA suite is needed.
- **Why not never:** an Open Badge is the one form other systems (employers' tools, wallets, universities) can check without asking Flisk. The page's fields are already the ones it needs: issuer, recipient (the GitHub number), `validFrom`, `validUntil`, achievement, status.
- **What we do now so that later is cheap:** the list uses the same words (`validUntil`, `passed` as `validFrom`), the code is the future `jti`, and the status call is the seed of the status list. A later step adds `GET /api/badge/<code>.json` returning the credential and a "Download Open Badge" link on the page.

## Considered options

| Option | Good | Bad |
| --- | --- | --- |
| **Own page on badges.flisk.si, public list, no call (chosen, with the live status call)** | Free; matches the existing site; nothing new to secure | A delay of hours (measured, see Context) |
| Signed service call to badges (B) | Instant | badges has no server; needs a Worker and a connectors ADR; to save a delay of hours |
| Page on learn.flisk.si (C) | Live | Worker request for every view and every bot, on a limit that is nearly used |
| **Credly** | The best-known share flow; earners know it; LinkedIn integration built in | Credly publishes no price and sells through a sales form; third parties say thousands a year, not confirmed. The owner's rule is no paid service, and the badge would live outside Flisk and under Credly's terms, which I could not read. The earner's name cannot be hidden there either |
| Open Badges 3.0 now | A standard other tools read | New secret and design work; LinkedIn does not use it; see part 7 |
| A course badge from `localStorage` | Cheap; people would like it | A certificate nobody can believe; one edit in the console makes it |
| Only a PDF certificate | Nothing to host | No way to verify |
| A LinkedIn Page for Flisk | Logo; the official button | Says Flisk is a company or a school; owner's decision |

## Build plan

ICE = Impact x Confidence x Ease, 1 to 10 each. "Learn" is flisk-sh/learn, "badges" is flisk-sh/badges.

| # | Step | Done when | I | C | E | ICE |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Learn: badge code, public list, status call.** A pass gets a code; `publish` and `unpublish` routes write and remove `b:<code>` in the `public` object; the two read routes; delete unpublishes first; `PRIVACY.md` and its test | `bun test`: a pass publishes and appears in the list; the status says valid; make private and delete both give 404 and an empty list; a delete that cannot unpublish deletes nothing | 8 | 6 | 7 | 336 |
| 2 | **badges: read the list, build `/learn/<code>/`.** The fixed PNG, the Open Graph tags, the status script, "Learn" section on a person's page, a fixture test with no network | `node --test` passes; a fixture page shows valid, expired and withdrawn; `check_link_preview` on the built page finds no problem; a failed read keeps the old site | 8 | 6 | 6 | 288 |
| 3 | **Learn: the share panel.** Make public and make private, the copy fields, the two LinkedIn buttons, greyed until the page is live | A person passes on a test account, makes it public, and the page opens within one build | 7 | 6 | 6 | 252 |
| 4 | **Try the link with a real LinkedIn account** and write what happens in this ADR (does it fill in, what the entry looks like, what the post preview shows) | Both buttons used once on a real profile, with a screenshot of each result, and this ADR updated | 6 | 6 | 8 | 288 |
| 5 | **Measure the Worker calls** of the status route for 7 days and record them in ADR 0019 of flisk-sh/gel | A number per day in 0019; the 60-second cache added if it is over 5% of the free limit | 5 | 6 | 8 | 240 |
| 6 | **"Labs passed" badge** for courses with labs on a Fleet computer: `/api/check` writes passed steps; a second badge kind | Own ADR first. Done when one course earns the badge and a `runs_on: own` course is shown as "not available" with the reason | 6 | 5 | 4 | 120 |
| 7 | **Open Badges 3.0 JSON** and "Download" | Own ADR in flisk-sh/connectors for the signing key first; a credential that passes 1EdTech's validator | 5 | 5 | 3 | 75 |

Build order: 1, 2, 3, 4, then 5 (it needs real visits, so it starts when 3 is live). By ICE alone 4 would come before 3, but the link needs the share panel first. No confidence is above 6, because nothing here has been measured or tried yet. 6 and 7 wait for an owner's yes and their own ADRs.

**We will know it worked** when, within 60 days of Foundations opening, one person has pressed "Make public", a stranger has opened the page from LinkedIn, and a withdrawn badge showed "withdrawn" on the next page view.

## Consequences

Good:
- Nothing new to secure between services, and no new store. Static pages stay off the Worker limit.
- The only badge is one a server has graded. Nobody can claim a certificate by editing their browser.
- The person controls whether it is public, and deleting works.

Bad:
- A new badge page appears within a few hours, sometimes longer; a withdrawn one can stay in the static copy and in LinkedIn's preview cache as long. The live status line fixes only what a person sees on opening the page.
- LinkedIn's link probably will not fill the form in, so the person copies six fields. If LinkedIn also changes the form, this part needs repair.
- The page shows a GitHub name, not a real name. A hiring person can read that as weaker than a named certificate.
- "Open book, not supervised" makes the badge a weaker proof than Credly-style or AWS-style ones, and says so.

## Decisions of the owner

On 2026-12-23 the owner accepted every recommendation below. Point 9 is open: it needs somebody who is signed in to LinkedIn.

1. **Only the Foundations badge in the first version?** Recommend yes.
2. **A course or track badge: never, or later as "Labs passed: <course>" for labs that run on a Fleet computer?** Recommend later, under that name, never for reading, never for Docker or Tilt.
3. **How badges.flisk.si learns of a badge: public list read in its build (D), or a signed service call (B)?** Recommend D. B needs a Worker on badges.flisk.si and an ADR in flisk-sh/connectors before any code.
4. **The name of the issuer on LinkedIn: plain text "Flisk" now, or create a LinkedIn Page?** Recommend plain text now; a Page is a separate choice about what Flisk is.
5. **The title of the LinkedIn entry: "Flisk Foundations", with "open book, not supervised" on the page and in the post text, or "Flisk Foundations (open book)" in the title?** Recommend the plain title; the page carries the line.
6. **Delete takes a few hours, sometimes longer, to leave the static page (and longer in LinkedIn's cache). Is that acceptable?** 0136 says a delete happens at once. Recommend yes, with the live "withdrawn" status and a line in `PRIVACY.md`.
7. **Do the two new public read routes of Learn need a connectors ADR?** I think no, because no service identity is used. Recommend no connectors ADR; say so in review of this one.
8. **Open Badges 3.0 later, not now?** Recommend yes.
9. **Who tests the LinkedIn link with a real account (step 4)?** Needs a signed-in LinkedIn; I did not have one.
