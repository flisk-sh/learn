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
A Worker keeps nothing between requests, so anything that must last goes to a store. This lesson shows four of Cloudflare's, and each is good at one job. You need no database knowledge for it. Three words from the table: a **row** is one line of a table, such as one order. A **cache** is a copy kept close by, so that the next read is fast. **S3** is Amazon's store for files, which many programs know how to use.

| Store | What it is | Pick it when |
| --- | --- | --- |
| **KV** | Key and value. A name, and some text for it | You read a lot and write rarely: settings, a list of questions, a cache |
| **D1** | A database with tables, asked in SQL (it is SQLite inside) | You have rows and want to search, sort or count them |
| **Durable Objects** | One small program with its own storage, one copy for each name | Many requests must be put in order: a counter, a person's session, a chat room |
| **R2** | Files, like Amazon's S3 | You store big things: pictures, video, backups |

## KV: fast to read, slow to agree

KV copies your data around the world, so a read is fast. The price: a change can take **up to 60 seconds or more** to be seen in other places. Cloudflare says KV is not for anything where two writes must not lose each other.

The exam questions of this site fit KV: they change rarely and are read often. The score of a person who is answering does not.

This is all it takes. In `wrangler.toml`, at the end, you give the store a name that your code will use. That is called a **binding**:

```toml
[[kv_namespaces]]
binding = "NOTES"
id = "local"
```

On your own computer the `id` can be any text. For a real deploy it is the id of a store that you made in your account. In the Worker, the binding arrives in `env`, the second thing that `fetch` receives:

```js
export default {
  async fetch(request, env) {
    const old = await env.NOTES.get('greeting');
    await env.NOTES.put('greeting', 'Hello again');
    return Response.json({ old });
  },
};
```

- `get` returns the text under that name, or `null` when there is none yet.
- `put` writes it. KV keeps text, so turn a number into text with `String(5)`, and back with `Number('5')`.
- `Response.json` sends an object as JSON, the format in which programs exchange data.

The first request answers `{"old":null}`, and the second `{"old":"Hello again"}`.

## D1: when you want SQL

D1 is a SQLite database. **SQL** is the language for asking a database: `SELECT` reads rows and `INSERT` adds one. A **join** puts rows of two tables together, such as each order with the name of its customer. It is the right place for a list that you filter and count.

## Durable Objects: one place that orders the writes

A Durable Object is a name that always leads to the **same** instance of your code: one running copy, with its own memory. Requests for that name arrive one after another, so two quick writes cannot lose each other.

That is what makes it right for one person's data. This site keeps each person's exam attempts in one Durable Object, found by the person's id.

## R2: files

R2 stores objects and does not charge for data you send out to the internet. Use it for what does not fit in a database row.

## What each costs on the free plan

All of these are free up to a daily or monthly amount. These are Cloudflare's own numbers, read on 2026-12-23. The pages in Sources have the current ones.

A **GB-second** is one GB of memory in use for one second. A **GB-month** is one GB kept for a whole month.

| Store | Free plan |
| --- | --- |
| KV | 100,000 reads, 1,000 writes, 1,000 deletes and 1,000 list requests a day; 1 GB stored |
| D1 | 5 million rows read and 100,000 rows written a day; 5 GB in all; 10 databases |
| Durable Objects | 100,000 requests and 13,000 GB-s of running time a day; SQLite storage 5 GB in all |
| R2 | 10 GB-month stored, 1 million writes and 10 million reads a month (Standard storage) |

Notice what is small. KV allows **1,000 writes a day**, and D1 **100,000 rows written**. A counter that writes on every visit uses them up fast. KV is also wrong for it for another reason: two visits at the same moment can both read 7 and both write 8, and one visit is lost. A Durable Object lets them in one after the other, so it counts right.

## The way to choose

Ask these in order, and stop at the first yes:

1. Is it a **file**? R2.
2. Must two requests **never overwrite each other**? A Durable Object.
3. Do you **ask questions** of it (filter, count, join)? D1.
4. Otherwise it is a small value that is read often? KV.

In the lab you try KV on your own computer, with no account: `wrangler dev` makes a pretend KV in a folder called `.wrangler`. You keep a count in it there, because that is an easy way to see a value stay. For real visitors, use a Durable Object, for the reason above.
