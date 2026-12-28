# 0033. Courses by other people

Status: Accepted (2026-12-28). The owner said yes. Proposed 2026-12-27. The owner asked for courses made by content creators, "more like a marketplace", starting with people who make IT cheat sheets on Pinterest. Nobody has been contacted. The format of a course is [0034](0034-the-format-of-a-course.md).

## In short

- **Yes to creators, and yes to people who make IT cheat sheets.** They can already choose what matters and explain it on one page.
- **Look for the person who drew the sheet, not for the Pinterest account.** A board is usually a collection of other people's pictures. Pinterest is where we find a sheet; its author may publish somewhere else.
- **A cheat sheet is not yet a course.** It has no order, no practice and no check. Learn adds those: Claude makes a first draft from the author's own sheet, and the author corrects it.
- **Start with invitations, not with a marketplace.** Ask 10 people, publish one course, and build uploads and payments only if that works.
- **IT first, any subject later.** Learn's advantage is a real computer beside the lesson, and that helps only with IT.

## Context

Learn has 19 courses, all written by Flisk. It has few visitors, and nobody had finished the exam on 2026-12-27 ([live count](https://learn.flisk.si/api/exam/count)). A marketplace needs both creators and learners, and we have few of either. So we can't promise a creator an audience or income. We can offer work that they would otherwise have to do alone.

| What a good cheat sheet shows | What a course needs as well |
| --- | --- |
| The author knows what to leave out | An order: what comes first, and why |
| It is clear and looks good | Something to do, and a check that it worked |
| People save it | Learners who finish |

**Not checked:** how many authors of IT cheat sheets are on Pinterest, and how many would want this. Pinterest doesn't let our tools read its pages. Step 1 below answers the first question, and step 2 the second.

## Decision

### 1. What a creator gets, and gives

| The creator gets | The creator gives |
| --- | --- |
| A draft course made from their sheet, to correct | A sheet that they made themselves |
| Labs on a real computer, a test and a certificate for their learners | About two hours to correct the draft (our guess; measure it with the first one) |
| Their name, picture and link at the top of the course | A yes before it goes live, and answers when a learner finds a mistake |
| Their course as files that they can take away | Permission for Learn to show, translate and correct it |

A creator may link to their own paid book or course on their page. So they can earn something before Learn handles any money.

### 2. Rights

- The creator keeps the copyright, and can take the course down. Certificates that people already have stay valid.
- The course does not come under this repository's MIT licence, which would let anybody sell it. Guest courses get **their own repository**, with a licence in each course folder.
- We never make a course from somebody's sheet before they say yes.
- The written terms need the owner's approval before the first course goes live.

### 3. Quality and safety

The same rules as for our own courses, and three more:

1. **A person reads every command.** A lab command runs on the learner's computer, and that computer can hold the learner's keys from other labs (`src/labs.js` loads them from `.env`). A bad command could steal them. Until guest labs run on a computer of their own, a guest course has no lab that needs a key.
2. **Learn takes one reviewed version**, by its commit. A later change by the creator is not live until somebody has reviewed it.
3. **The page says who made it:** "By <name>. Checked by Flisk." The certificate is silver and names the author too. A guest course never counts towards the Flisk certification ([0030](0030-a-course-certificate-is-not-the-certification.md)).

### 4. How we ask

One personal message to each person, sent by the owner, in the place where that person publishes. No bulk messages and no automatic ones: [Pinterest forbids](https://policy.pinterest.com/en-gb/community-guidelines) unsolicited commercial messages that are sent repeatedly, and so would we.

### 5. Money comes last

No payments in the first version. When a creator asks to sell, that is a new decision for the owner. What we know today:

- Udemy leaves the instructor [97% of a sale that they brought and 37% of other sales](https://teach.udemy.com/business-terms-update-march-2021/) (terms of 2021), and [15% of subscription income from January 2026](https://teach.udemy.com/enabling-investment-subscription-terms-update/). An offer has to beat that for creators who bring their own learners.
- Stripe's normal payouts to other countries work [between a fixed list of countries](https://docs.stripe.com/connect/cross-border-payouts). Ukraine is not on it, so some Ukrainian authors would need another way.
- With paid sellers come tax reports ([DAC7](https://www.belastingdienst.nl/wps/wcm/connect/en/business/content/information-for-platform-operators-dac7) does not ask for sellers who earn nothing). Which EU platform rules apply is a question for a lawyer before anybody can upload without a review.

## Steps

ICE as in [0015](0015-one-scored-roadmap.md): Impact x Confidence x Ease. The scores are judgement. A step enters the roadmap when the owner accepts it.

| Step | What | I | C | E | ICE | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | List 20 people who drew an IT cheat sheet themselves, with proof and where they publish | 6 | 6 | 9 | 324 | 20 names, or we know that there are fewer |
| 2 | Write the invitation and one example, a sheet of our own turned into a lesson. The owner sends it to 10 people | 9 | 4 | 7 | 252 | 10 sent, answers counted |
| 3 | A page "Teach on Learn": what you get, what you give, the example | 6 | 5 | 7 | 210 | The invitation links to it |
| 4 | Make the first guest course with its author | 9 | 4 | 5 | 180 | It is live, and the author said yes to it |
| 5 | A skill for creators: from a sheet to a draft that passes our checks | 7 | 5 | 5 | 175 | A second author uses it without our help |
| 6 | Open uploads, payments, ratings | 8 | 2 | 2 | 32 | Decided only after the test below |

**Go on to step 6 only if**, within 60 days of the first message, 3 of 10 people say yes, 2 courses are live, and 30 people outside Flisk finish a guest course. The numbers are our choice, not a measurement. If fewer than 2 of 10 say yes, we ask why before we build more.

## Where the link goes

Added 2026-12-28. The owner asked on which Flisk sites people should find "Create your course". It starts on Learn: the page at `/teach`, linked from the home page and every footer. Other sites follow when the owner picks them; `roadmap.flisk.si` and `flisk.sh` score highest after Learn.

## Considered options

| Option | Good | Bad |
| --- | --- | --- |
| **Invite a few authors, publish with review (chosen)** | Shows cheaply if anybody wants it. Quality stays ours | Slow, and the owner writes to people |
| Open marketplace now | It is the final idea | Empty shelves, and unknown people's commands on learners' computers |
| Pay authors for each course | More people say yes | Costs money before we have learners |
| People who already sell courses | They know how to teach | They have an audience and income elsewhere, so we have little to offer |
| Writers of free tutorials and open source docs | They already write steps in Markdown | Many are not used to design. A good second group |
| Claude writes all courses | Fast | No new voices, and no author who brings their own followers |

## Consequences

Good: courses that Flisk could not write, each with an author who has a reason to share it. The first four steps need no new service.

Bad: somebody has to review every course, and that does not grow. Guest courses can become old when their author leaves; then we correct them or take them down.
