---
title: Install Tilt and check it
minutes: 5
icons: [live-preview]
sources:
  - [Install Tilt, https://docs.tilt.dev/install.html]
  - [Tilt releases and checksums, https://github.com/tilt-dev/tilt/releases]
  - [flisk doctor and Tilt, https://github.com/flisk-sh/flisk-cli/blob/main/docs/troubleshooting.md]
---
Tilt is a program that watches your files and keeps your services up to date. Flisk starts it for you every time you run `flisk up`, so it must be on your computer. You do not need to know Tilt first.

## Install it

Tilt's own install page gives one command for macOS and Linux, and one for Windows. The installer first looks for a package manager and uses it if it finds one.

**macOS and Linux**

```bash
curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/tilt-dev/tilt/master/scripts/install.sh | bash
```

(Tilt's page shows the same command without `--proto '=https' --tlsv1.2`. Those two flags only refuse anything but a secure connection.)

or, with Homebrew (macOS or Linux):

```bash
brew install tilt
```

**Windows**, in PowerShell:

```powershell
iex ((new-object net.webclient).DownloadString('https://raw.githubusercontent.com/tilt-dev/tilt/master/scripts/install.ps1'))
```

or, with Scoop:

```powershell
scoop bucket add tilt-dev https://github.com/tilt-dev/scoop-bucket
scoop install tilt
```

Tilt says that without a package manager, the installer downloads a binary and puts it in `~/.local/bin`, `/usr/local/bin` or `~/bin`, depending on your system and on what is already on your `PATH`. On Windows without Scoop you must add the install folder to your `PATH` yourself.

A piped script runs with your rights. If you prefer to read it first, open the address in a browser, or download the release file from Tilt's releases page and check it against the `checksums.txt` file next to it.

Tilt's install page also lists Docker, `kubectl` and a Kubernetes cluster. **Flisk uses only Docker.** It does not need a cluster. The lesson "What Flisk does with Docker for you" explains why.

## Check it

```bash
tilt version
```

You should see a line such as:

```text
v0.37.8, built 2026-10-01
```

Your numbers will differ. Then ask Flisk:

```bash
flisk doctor
```

Look for `✓ Tilt v0.37.8, built 2026-10-01 is available`.

## If Tilt is missing

Flisk prints this, and we ran it on a computer where `tilt` could not be found:

```text
✗ Tilt CLI not found
ℹ Fix: Install Tilt: curl -fsSL https://raw.githubusercontent.com/tilt-dev/tilt/master/scripts/install.sh | bash
  Verify: tilt version
  Docs: https://docs.tilt.dev/install.html

Fix first
  1. Tilt CLI
     curl -fsSL https://raw.githubusercontent.com/tilt-dev/tilt/master/scripts/install.sh | bash

✗ Doctor failed. Fix the items above, then run: flisk doctor
```

`flisk doctor` exits with code 1 when something fails, so a script can stop there. Run the fix, **open a new terminal**, run `tilt version`, and run `flisk doctor` again.

If `tilt version` still says `command not found` after the install, see the lesson "Fix the common Tilt errors".
