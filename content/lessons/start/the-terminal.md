---
title: The terminal, and your first command
minutes: 8
icons: [first-code]
sources:
  - [Command line crash course (MDN), https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line]
  - [Download Node.js, https://nodejs.org/en/download]
---
A **terminal** is a window where you type what you want the computer to do. A programmer uses it all day, and you need only a few words of it to start.

## Open it

The quickest way is on this page: press **Open a computer**. You get a small Linux computer with a terminal, and nothing you type there can harm your own. Press **Run** on a command below, or type it yourself.

Your own computer has a terminal too:

- **Mac:** press Command and Space, type `Terminal`, press Return.
- **Windows:** open the Start menu, type `Terminal`, press Enter.
- **Linux:** open the app called Terminal.

## Four commands

```bash
pwd
mkdir my-first-tool
cd my-first-tool
ls
```

`pwd` shows which folder you are in. `mkdir` makes a folder. `cd` goes into it. `ls` lists what is inside, which is nothing yet. You cannot break your computer with these four.

## Install Node.js

**Node.js** runs programs written in JavaScript. The computer on this page has it. For your own computer, get it from [nodejs.org](https://nodejs.org/en/download), then close the terminal and open it again. Check it:

```bash
node --version
```

A line such as `v22.12.0` means it works. `command not found` means the terminal does not see it yet: close the window and open a new one.
