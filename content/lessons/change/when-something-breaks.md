---
title: When something breaks
minutes: 5
icons: [traces, flisk-analytics, cilytics]
sources:
  - [Traces, https://traces.flisk.si]
  - [Cilytics, https://cilytics.flisk.si]
---
Three products look at what happens after a change. Each answers a different question.

| Question | Product |
| --- | --- |
| Which backend call failed, or was slow? | **Traces** |
| Which build is red, slow or unreliable? | **Cilytics** |
| Who visits, and which pages do they read? | **Flisk Analytics** |

## Traces shows problems only

It keeps errors, wrong routes, slow calls and reached limits. When all is well it records nothing, so an empty list is good news.

## How Cilytics counts

The **pass rate** compares passed runs with failed ones. Cancelled and skipped runs are left out, because they say nothing about the code. So a workflow that is often cancelled can still show 100%.

## A limit to design around

Flisk's Workers share **100,000 free requests a day**. When they are used up, those sites answer with error 429 until 00:00 UTC.

Static files do not count. That is why the pages, lessons and practice exam on this site are plain files, and only the actions that need a server use one. If you build a Flisk site, make the same split.
