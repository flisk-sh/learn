# 0034. The format of a course

Status: Accepted (2026-12-28). The owner said yes. Proposed 2026-12-27. The owner asked if Learn should use a common open format, named Open edX and SCORM, asked to try all of them, and does not want one that stops growing. Goes with [0033](0033-courses-by-other-people.md).

## In short

- **Keep what we have as the source: a folder of Markdown and YAML in git.** An agent can write it, a person can read the change, and CI can run its commands.
- **Export when somebody asks.** First to **Open edX**, which is the most active of the course platforms here. To **SCORM** only for a company whose system needs it.
- **SCORM is the old one.** Its last version is from 2009, and its owner recommends xAPI and cmi5 for new purchases. Company learning systems still ask for it, so it is a way out and never our source.
- **Open Badges 3.0** stays the plan for certificates ([0014](0014-badges-people-can-share.md), part 7).

## What we tried

On 2026-12-27 the lesson [Images, containers and ports](../../content/lessons/docker/images-containers-ports.md) and one question were put into each format and opened with free software. No account was needed.

| Format | What it is for | What happened |
| --- | --- | --- |
| **Open edX (OLX)** | A whole course, as XML files | **Works.** Imported into a real Open edX server (Tutor 22). A learner signed in, read the lesson, and got 0 for the wrong answer and 1 for the right one |
| **SCORM 1.2** | A package for a company's learning system | **Works.** Made with LiaScript, played in scorm-again: "completed", 100 points |
| **LiaScript** | A course in one Markdown file | **Works.** Also wrote packages for SCORM 2004, xAPI and IMS, which we did not play |
| **TutorialKit** | Coding tutorials: folders of Markdown | **Works.** The lesson was copied as it is and the site was built. The question was left out |
| **H5P** | One interactive exercise | **Works in part.** An exercise type that we wrote ourselves gave the right score. The ready-made ones are on a server that our test computer can't reach |
| **QTI 3** | Questions and tests | **Works.** The question was shown and marked right and wrong |
| **Common Cartridge 1.3** | Moving a course between school systems | **Works in part.** Open edX's own converter read it. We had no school system to import it into |
| **xAPI** | A record of what a learner did | **Works.** "Passed" was saved in Ralph, an open source record store, and read back |
| **cmi5** | Starting a course and recording it, on xAPI | **Works in part.** Started, passed, completed and ended, against a small stand-in that we wrote for the learning system |
| **LTI 1.3** | Opening Learn from inside another system | **Works.** A signed start was accepted and a false signature refused. The other system was a stand-in |
| **Open Badges 3.0** | A certificate that other systems can check | **Works.** A signed certificate was accepted and a changed one refused |

SCORM, xAPI, cmi5 and LTI say how a course talks to a learning system. They don't say how a lesson is written. So "which format" is two questions: how we write, and what we can hand over.

## Is it alive?

Latest release and number of releases in the last 12 months, from npm and PyPI on 2026-12-27. The package is one that uses the format, so it shows if people still work with it. It does not show how many people use it.

| Format | Who is behind it | The specification | A package that uses it | Alive? |
| --- | --- | --- | --- | --- |
| Open edX (OLX) | The Open edX project | Part of the platform: [two releases a year, Verawood in July 2026](https://docs.openedx.org/en/latest/community/release_notes/named_release_branches_and_tags.html) | openedx-core, 21 December 2026, 83 releases | **Yes, very** |
| LiaScript | An open source project | Its own Markdown | exporter, 18 December 2026, 60 releases | Yes, but one project |
| QTI | 1EdTech | [3.0, 2022](https://1edtech.org/standards/qti/index) | @citolab/qti-components, 15 October 2026, 147 releases with previews | Yes |
| LTI | 1EdTech | [1.3](https://www.1edtech.org/standards/lti) | ltijs, 6 October 2026, 14 releases | Yes |
| Open Badges | 1EdTech | [3.0](https://www.imsglobal.org/spec/ob/v3p0/impl) | openbadgeslib, 5 December 2026, 47 releases | Yes |
| H5P | H5P Group | [New design in February 2026](https://h5p.org/node/1555998) | @lumieducation/h5p-server, 27 December 2026, 19 releases | Yes |
| xAPI | ADL (US Department of Defense), IEEE | [IEEE standard since 2023](https://adlnet.gov/news/2023/11/22/xAPI-Officially-Becomes-a-Published-IEEE-Standard) | @xapi/xapi, 13 December 2026, 2 releases | Yes, slow |
| cmi5 | ADL, IEEE | [IEEE version still being written](https://standards.ieee.org/ieee/9274.3.1/11183/) | @xapi/cmi5, October 2024, none | Slow |
| Common Cartridge | 1EdTech | [1.4, "Candidate Final"](https://www.1edtech.org/standards/cc) | cc2olx, 6 December 2026 | Slow |
| SCORM | ADL | [Last version 2009](https://en.wikipedia.org/wiki/Sharable_Content_Object_Reference_Model). ADL says it is ["being overtaken"](https://adlnet.gov/past-projects/scorm) and recommends xAPI and cmi5 | scorm-again, 22 December 2026, 42 releases | **Frozen, but still widely used** |
| TutorialKit | StackBlitz | Its own Markdown | @tutorialkit/astro, September 2025, none | **No release in 15 months** |

## Decision

1. **The source stays Markdown and YAML**, as in `content/`: `course.yaml` for the order, one file for each lesson, one for each lab. A guest course (0033) is one such folder. We write this down as a page for creators.
2. **Nobody has to know the format.** A creator gives a sheet, and an agent writes the files. The creator reads the finished page.
3. **The build is the check.** A course that does not build, has a broken link or a command that fails is not published.
4. **An export is a small converter from that folder.** We build the Open edX one first, when somebody wants to take a course there. The throwaway one for this test was about 20 lines, for one lesson and one question.
5. **What an export loses is said on the page.** The computer beside the lesson, the checked labs and the certificate stay on Learn. An LTI link could bring them into another system, and that is a later decision.
6. **We don't run Open edX.** It would replace a static site with a server that needs MySQL, MongoDB, Redis and a search engine; its main image alone is 5 GB.

## Considered options

| Option as our source | Why not |
| --- | --- |
| Open edX's XML (OLX) | The best of the platform formats. But one lesson and one question took 10 files, and we know of no other platform that uses it as its own format. It has no place for our labs |
| SCORM or cmi5 | A package with finished web pages inside. You can't edit or review a lesson in it |
| H5P | Good for one exercise. Each one needs its own JavaScript library |
| LiaScript | The nearest standard to ours, and it exports to SCORM and xAPI. A course needs its player, and our labs would not fit. We can use its exporter |
| TutorialKit | Has the same shape as ours, but no release in 15 months |

## Consequences

Good: nothing to rewrite, and no format can be taken away from us. A creator can leave with plain files.

Bad: our folder is not a standard, so another system can't open it until we write the converter. If companies ask for courses in their own learning system, SCORM moves up, old as it is.

**Look again** when the first creator or company asks for an export, or when the IEEE version of cmi5 is published.
