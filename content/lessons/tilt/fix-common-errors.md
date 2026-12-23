---
title: Fix the common Tilt errors
minutes: 6
icons: [live-preview]
sources:
  - [Tilt troubleshooting FAQ, https://docs.tilt.dev/faq.html]
  - [Troubleshooting flisk and Tilt messages, https://github.com/flisk-sh/flisk-cli/blob/main/docs/troubleshooting.md]
  - [How flisk up works, https://github.com/flisk-sh/flisk-cli/blob/main/docs/how-flisk-up-works.md]
---
Each entry gives the words you see, what they mean, and what to do. The `tilt` messages below were produced by running Tilt v0.37.8 on a Mac for this lesson.

## `tilt: command not found`

```text
bash: tilt: command not found
zsh:1: command not found: tilt
```

The shell cannot find a program called `tilt` in any folder of your `PATH`. Either Tilt is not installed, or it is installed in a folder the shell does not look in.

1. Run `which tilt`. If it prints a path, Tilt is there and the problem was a terminal that started before the install. **Open a new terminal.**
2. If it prints nothing, look in the usual places: `ls ~/.local/bin/tilt /usr/local/bin/tilt /opt/homebrew/bin/tilt ~/bin/tilt`. If you find it, add its folder to your `PATH` (in `~/.zshrc` or `~/.bashrc`: `export PATH="$HOME/.local/bin:$PATH"`) and open a new terminal.
3. If it is nowhere, install it (lesson 1), then open a new terminal.

On Windows, press the Windows key, type `env` and edit "environment variables for your account": add the folder with `tilt.exe`. Then open a new PowerShell window.

Flisk's own message for this case is `✗ Tilt CLI not found`.

## `Tilt cannot start because you already have another process on port 10350`

```text
Error: Tilt cannot start because you already have another process on port 10361
If you want to run multiple Tilt instances simultaneously,
use the --port flag or TILT_PORT env variable to set a custom port
Original error: listen tcp 127.0.0.1:10361: bind: address already in use
```

Another Tilt, or another program, holds the Tilt screen's port. Flisk usually picks a free port itself. If you set `TILT_PORT` and that port is held by another project, Flisk stops and asks you to choose another one or to stop the other stack. Look at what holds it: `lsof -i :10350`. Do not stop a process that you did not start.

## A Tiltfile error

```text
ERROR: .../Tiltfile:1:23: got identifier, want ','
```

The text names the file, the line and the column. Here a comma was missing. In a Flisk project the Tiltfile is generated: do not edit it, run `flisk config regenerate`, and report the error if it comes back.

## `No Tiltfile found`

```text
ERROR: No Tiltfile found at paths '.../Tiltfile'.
```

You ran Tilt in a folder that has no Tiltfile. For Flisk, run `flisk up` from inside the project and let it pass `-f`.

## `Build Failed`

```text
x │ ERROR: Build Failed: Command "exit 3" failed: exit status 3
```

A command that Tilt ran ended with an error. The number is the exit code. The log above this line has the reason. For a service, the cause is usually in its own `Dockerfile` or `service.json`.

## Docker is the problem, not Tilt

If the log says it cannot reach the Docker daemon, nothing is wrong with Tilt: the engine is off. Start it (lesson 1 of the Docker course), then run `flisk up` again.

## Still stuck

Run `flisk doctor` and read the lines that start with `✗`. Each has a `Fix:` line below it. Search the Flisk troubleshooting page for the first words of your message. Tilt's own FAQ is at docs.tilt.dev.
