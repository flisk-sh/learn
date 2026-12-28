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

The quickest way is on this page: press **Open a computer**. You get a small computer with a terminal, and nothing you type there can harm your own. It runs Linux, a system like Windows or macOS that most servers use. Press **Run** on a command below, or type it yourself.

The first time takes a few minutes. You sign in with GitHub, a free account that most programmers have. Then you choose a **provider**, the company that rents out these computers, and make an account there too. The provider gives you a **key**: a long password for programs. You copy it into this page once. If you do not want that, use your own computer. Every step of this course works there.

Your own computer has a terminal too:

- **Mac:** press Command and Space, type `Terminal`, press Return.
- **Windows:** open the Start menu, type `Terminal`, press Enter.
- **Linux:** open the app called Terminal.

## Five commands

```bash
pwd
mkdir my-first-tool
cd my-first-tool
ls
```

`pwd` shows which folder you are in. `mkdir` makes a folder. `cd` goes into it. `ls` lists what is inside, which is nothing yet. To go back out of a folder:

```bash
cd ..
```

The two dots mean "the folder around this one". You need it when you run `mkdir` and `cd` twice by accident, and are now in a folder inside a folder. You cannot break your computer with these five.

## When you make a typing mistake

Type `pdw` in place of `pwd`, and the terminal answers with a line that ends in `not found`. It does not know a command with that name, and nothing else happened. Look for the wrong letter and type it again. You may also see `exit 127`: the same thing as a number.

## Install Node.js

**Node.js** runs programs written in JavaScript. The computer on this page has it. For your own computer, get it from [nodejs.org](https://nodejs.org/en/download), then close the terminal and open it again. Check it:

```bash
node --version
```

A line such as `v22.12.0` means it works. `not found` here means that the terminal does not see Node.js yet: close the window and open a new one.
