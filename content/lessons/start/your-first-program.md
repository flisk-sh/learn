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

On the computer of this page, press **Edit price.js**, type the lines below, and press **Save to the computer**. On your own computer, open a text editor such as [Visual Studio Code](https://code.visualstudio.com/), and save them as `price.js` in your folder.

```js
const amount = Number(process.argv[2]);
const price = Number(process.argv[3]);
console.log(`Total: ${amount * price}`);
```

## Run it

```bash
node price.js 4 2.5
```

`node` starts the program. After it come the file and your two numbers, with a space between them. The computer prints `Total: 10`.

## What each line says

- `const amount = ...` gives a name to a value. `const` means that the name keeps this value.
- `process.argv` is the list of the words you typed. A computer counts from 0: number 0 is `node`, number 1 is `price.js`, and so number 2 is your first number.
- `Number(...)` turns that word into a number.
- `console.log(...)` prints.
- The text stands between two **backticks** (`` ` ``). That is not the quote mark `'`. On many keyboards it is the key left of the 1. Inside backticks, `${...}` is a gap that JavaScript fills: it works out `amount * price` and puts the result there. The `*` means times.

## Make it yours

Add a line that prints the total with 22% tax, and run it again. In JavaScript the sign `%` does not mean percent, so write 22% more as `* 1.22`. For `4` and `2.5` the right answer is `12.2`. Try it first, then compare.

<details><summary>One way to write it</summary>

```js
console.log(`With tax: ${amount * price * 1.22}`);
```

</details>

## When something is wrong

The computer prints a long message. Read two parts of it. The first line ends with the place, such as `price.js:3`: file `price.js`, line 3. The line with the word `Error` says what is wrong. The rest is for later. Reading that message calmly is most of the job.
