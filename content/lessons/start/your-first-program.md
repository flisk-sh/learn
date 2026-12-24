---
title: Write your first program
minutes: 12
files: [price.js]
icons: [first-code]
sources:
  - [JavaScript first steps (MDN), https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting]
---
A program is a list of exact instructions. Yours will work out a total: how many, times the price of one. A builder counts bricks, a shop owner counts boxes, a lawyer counts hours.

## Write the file

On the computer of this page, press **Edit price.js**. On your own computer, open a text editor such as [Visual Studio Code](https://code.visualstudio.com/). Save this as `price.js` in your folder:

```js
const amount = Number(process.argv[2]);
const price = Number(process.argv[3]);
console.log(`Total: ${amount * price}`);
```

## Run it

```bash
node price.js 4 2.5
```

The computer prints `Total: 10`.

## What each line says

- `const amount = ...` gives a name to a value. `process.argv[2]` is the first word you typed after the file name.
- `Number(...)` turns that word into a number.
- `console.log(...)` prints.

## Make it yours

Add a line that puts 22% tax on the total, and run it again. When something is wrong the computer says which line. Reading that message calmly is most of the job.
