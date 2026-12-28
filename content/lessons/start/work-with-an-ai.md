---
title: Work with an AI, and check its answer
minutes: 12
files: [waste.js, index.html]
icons: [first-code]
sources:
  - ["Reduce hallucinations (Claude docs)", https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations]
  - [JavaScript first steps (MDN), https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting]
---
An AI assistant, such as [Claude](https://claude.ai), ChatGPT or Gemini, can write code for you. You open it in your browser and write to it as you would to a person. Your value is that you know your trade, so you know when the answer is wrong.

## Ask clearly

Say what you have, what you want, and one example with the right answer:

> Here is my index.html. Add a box for waste in percent. For 4 pieces at 2.5 with 10 percent waste, the total must be 11.

## Find the mistake

An AI can give a wrong answer that sounds sure of itself. Here is one. Somebody asked for a total with waste, and the AI wrote this. Save it as `waste.js`:

```js
const amount = Number(process.argv[2]);
const price = Number(process.argv[3]);
const waste = Number(process.argv[4]);
console.log(`Total: ${amount * price + waste}`);
```

Run it without waste first:

```bash
node waste.js 4 2.5 0
```

It prints `Total: 10`, and that is right. Many people stop here. Now run your own example, where you know that the total must be 11:

```bash
node waste.js 4 2.5 10
```

It prints `Total: 20`. No error, no warning, only a wrong number. Can you see why, and repair it?

<details><summary>What went wrong</summary>

The program adds 10 to the total, as if 10 percent were 10 coins. It must add 10 percent *of* the total. The last line becomes:

```js
console.log(`Total: ${amount * price * (1 + waste / 100)}`);
```

Now it prints `Total: 11`.

</details>

## Check before you trust

1. Run it with your own example, where you already know the result.
2. Try a silly value: empty, zero, a negative number. When you see `NaN`, it means "not a number": the program tried to count with a word, or with nothing. A good program says so in words that a visitor understands. Ask the AI for that.
3. Ask the AI to explain any line that you cannot explain yourself.

## Never paste secrets

Do not give an AI a password, a key, or a client's private data. Invent an example that has the same shape.

## What next

You have written a program, put it on a page, and found a mistake in an AI's answer. The next course, [Run your app with Flisk](/courses/run), turns one page into a whole app.
