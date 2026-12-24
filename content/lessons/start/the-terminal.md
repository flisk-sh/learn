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

**Node.js** runs programs written in JavaScript. Get it from [nodejs.org](https://nodejs.org/en/download), then close the terminal, open it again and type:

```bash
node --version
```

A line such as `v22.12.0` means it works. `command not found` means the terminal does not see it yet: close the window and open a new one.
