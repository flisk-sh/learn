---
title: Where to keep data, in KV, D1, Durable Objects or R2
minutes: 9
icons: [websites]
sources:
  - [Workers KV, https://developers.cloudflare.com/kv/]
  - [D1, https://developers.cloudflare.com/d1/]
  - [Durable Objects, https://developers.cloudflare.com/durable-objects/]
  - [R2, https://developers.cloudflare.com/r2/]
  - [Workers pricing, https://developers.cloudflare.com/workers/platform/pricing/]
---
A Worker keeps nothing between requests, so anything that must last goes to a store. Cloudflare has four, and each is good at one job.

| Store | What it is | Pick it when |
| --- | --- | --- |
| **KV** | Key and value. A name, and some text for it | You read a lot and write rarely: settings, a list of questions, a cache |
| **D1** | A SQL database (SQLite) | You have rows and want to ask questions with SQL |
| **Durable Objects** | One small program with its own storage, one copy for each name | Many requests must be put in order: a counter, a person's session, a chat room |
| **R2** | Files, like S3 | You store big things: pictures, video, backups |

## KV: fast to read, slow to agree

KV copies your data around the world, so a read is fast. The price: a change can take **up to 60 seconds or more** to be seen in other places. Cloudflare says KV is not for anything where two writes must not lose each other.

Use it for the exam questions of this site, not for the score of a person who is answering.

## D1: when you want SQL

D1 is a SQLite database. You write `SELECT` and `INSERT`. It is the right place for a list that you filter and count.

## Durable Objects: one place that orders the writes

A Durable Object is a name that always leads to the **same** instance of your code. Requests for that name arrive one after another, so two quick writes cannot lose each other.

That is what makes it right for one person's data. This site keeps each person's exam attempts in one Durable Object, found by the person's id.

## R2: files

R2 stores objects and does not charge for data you send out to the internet. Use it for what does not fit in a database row.

## What each costs on the free plan

All of these are free up to a daily or monthly amount. These are Cloudflare's own numbers, read on 2026-12-23. The pages in Sources have the current ones.

| Store | Free plan |
| --- | --- |
| KV | 100,000 reads, 1,000 writes, 1,000 deletes and 1,000 list requests a day; 1 GB stored |
| D1 | 5 million rows read and 100,000 rows written a day; 5 GB in all; 10 databases |
| Durable Objects | 100,000 requests and 13,000 GB-s of running time a day; SQLite storage 5 GB in all |
| R2 | 10 GB-month stored, 1 million writes and 10 million reads a month (Standard storage) |

Notice what is small. KV allows **1,000 writes a day**, and D1 **100,000 rows written**. A counter that writes on every visit uses them up fast. Count in memory and write once a minute, or use a Durable Object.

## The way to choose

1. Is it a **file**? R2.
2. Must two requests **never overwrite each other**? A Durable Object.
3. Do you **ask questions** of it (filter, count, join)? D1.
4. Otherwise it is a small value that is read often? KV.

On your own computer you can try KV in the lab with no account: `wrangler dev` makes a pretend KV in a folder called `.wrangler`.
