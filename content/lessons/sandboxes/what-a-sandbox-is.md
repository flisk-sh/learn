---
title: What a sandbox is, and why an agent needs one
minutes: 7
icons: [fleet]
sources:
  - [E2B documentation, https://e2b.dev/docs]
  - [Fleet, https://github.com/flisk-sh/fleet#readme]
---
A **sandbox** is a separate computer, usually a small virtual machine, that you start for one job and throw away. Code that runs in it cannot touch your files, your keys or your other programs, because it is not on your computer.

## Why an agent needs one

An agent that can only talk is safe, and not very useful. An agent that can run commands can build, test and fix. The same power can also delete a folder, send a secret to a stranger or fill a disk.

You can give the agent your own computer and watch it closely. Or you can give it a sandbox, and let it do whatever it needs there.

| Where the agent runs | What a mistake can reach |
| --- | --- |
| Your own computer | Your files, your logged-in accounts, your network |
| A sandbox | Only what you put in the sandbox |

Three more reasons:

- **It starts clean.** Each job begins from the same image, so "it worked yesterday" is not a problem.
- **It can run what you do not trust.** Code from a model, from a stranger or from a package you have not read.
- **It can be many.** Ten agents get ten sandboxes, and they do not step on each other's files.

## What a sandbox does not do

A sandbox keeps the agent out of **your** computer. It does not decide what the agent may do **inside**.

- A key that you put in the sandbox is in the sandbox. The agent can read it and use it. Give a job only the keys the job needs.
- A sandbox with internet access can still send data out. Check what the provider lets you restrict.
- Some "sandboxes" are not isolated at all. Fleet's own **Fleet pod** provider runs on a host that you set up, and its entry says *Not a sandbox: trusted code only*. See [the last lesson](/courses/sandboxes/host-your-own-pod-host).

## What a sandbox has

A good one gives you four things, and you will see them in every provider:

1. **Create.** Ask for a machine of some size. It answers with an id.
2. **Run.** Send a command, and get the output and an exit code back. `0` means it worked.
3. **Files.** Put a file in, read a file out.
4. **Stop.** Delete it. A sandbox that runs costs money until you do, and most stop by themselves after a time.

That list is exactly the list of calls in [Get a computer from Fleet](/courses/agents/a-computer-from-fleet). Read that lesson for the Fleet way. This course does not repeat it.

## Where this course goes

1. How to start a sandbox with **E2B**, from E2B's own documentation.
2. How to **choose** among the providers that Fleet offers.
3. What **Host** is, and how it differs from Fleet.
4. A lab where you write the script that starts a sandbox, runs one command and stops it, without ever putting a key in a file.
