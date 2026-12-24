---
title: A receptionist that never sleeps
minutes: 8
icons: [flisk-inference, chat]
sources:
  - [Flisk Inference, https://inference.flisk.si/llms.txt]
  - [Flisk Chat, https://chat.flisk.si]
  - [Messages API, https://platform.claude.com/docs/en/api/messages]
---
**People ask Lena the same three questions all day:** how much, when, and where. An AI model can answer them, if you tell it what is true.

## Talk to a model from your own program

[Flisk Inference](https://inference.flisk.si) has a guest address that needs no key. You send two things: what the model should know, and the question.

```js
const res = await fetch('https://inference.flisk.si/v1/guest/messages', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    model: 'flisk-wolf-chat',
    max_tokens: 120,
    system: 'You answer for Salon Lena. A haircut is 25 euro.',
    messages: [{ role: 'user', content: 'How much is a haircut?' }],
  }),
});
const { content } = await res.json();
console.log(content[0].text);
```

`system` is your part. The visitor never sees it. Put the prices, the opening times and the rules there.

## Three things that separate a demo from a product

1. **It says when it does not know.** A model likes to answer everything. Tell it what to say instead: *Please call us.*
2. **It survives a bad day.** The model may be slow, or the free allowance may be used up. Catch that, and show the phone number. A customer must never see an error.
3. **It has a limit.** Somebody will paste a whole book. Refuse a long question before you send it, because every word costs time or money.

## Let an AI build next to you

Ask [Flisk Chat](https://chat.flisk.si) for a page for the same salon, and put it next to yours. What did it do better? What did it invent? Take the good ideas, and keep the true prices.
