---
title: Install Docker and check it
minutes: 6
computer: own
icons: [package]
sources:
  - [Docker Desktop for Mac, https://docs.docker.com/desktop/setup/install/mac-install/]
  - [Docker Desktop for Windows, https://docs.docker.com/desktop/setup/install/windows-install/]
  - [Docker Engine on Linux, https://docs.docker.com/engine/install/]
  - [Colima, https://github.com/abiosoft/colima]
  - [Compose plugin on Homebrew, https://formulae.brew.sh/formula/docker-compose]
  - [OrbStack quick start, https://docs.orbstack.dev/quick-start]
  - [OrbStack pricing, https://orbstack.dev/pricing]
---
Docker runs your programs in small, closed boxes called containers. Flisk uses it to start your app and its database. You need two things: the `docker` command, and an **engine** that does the work. The command alone is not enough.

## Pick one engine

| You use | Install it from | Start it |
| --- | --- | --- |
| **Docker Desktop** (Mac, Windows, Linux) | The download on Docker's install page | Open the Docker app and wait until it says it is running |
| **Colima** (Mac, Linux) | `brew install colima docker docker-compose docker-buildx`, then the step below | `colima start` |
| **OrbStack** (Mac) | Download it, or `brew install orbstack` | Open the OrbStack app |
| **Docker Engine** (Linux, no app) | Docker's Linux install page for your distribution | It starts as a system service |

**Only for Colima.** Homebrew installs Compose and the image builder as separate plugins, and Docker does not find them by itself. Link them once:

```bash
mkdir -p ~/.docker/cli-plugins
ln -s "$(brew --prefix)/opt/docker-compose/bin/docker-compose" ~/.docker/cli-plugins/docker-compose
ln -s "$(brew --prefix)/opt/docker-buildx/bin/docker-buildx" ~/.docker/cli-plugins/docker-buildx
```

If it says `File exists`, you already have that plugin. Leave it.

On Windows, Docker Desktop runs containers through WSL 2 by default. Flisk needs Linux containers.

**Who may use it for free.** This is what each vendor says on its own pages. Read them for your situation, because we cannot decide it for you.

- Docker says Docker Desktop is free for small businesses (fewer than 250 employees and less than $10 million a year in revenue), for personal use, education and non-commercial open source projects. Larger companies need a paid subscription.
- OrbStack says its free plan is for personal, non-commercial use, and that business use needs a paid plan.
- Colima is an open-source project, and its README says the licence is MIT.

## Check it: three commands, three answers

```bash
docker --version
docker info
docker compose version
```

The first only proves that the command exists. You should see a line such as `Docker version 29.6.0, build ...`.

The second asks the engine. You should see a long list that starts with `Client:` and has a `Server:` part with a `Server Version`. Versions differ on your computer.

If the `Server:` part is missing, or you read `failed to connect to the docker API` or `Cannot connect to the Docker daemon`, then the command works and the **engine is off**. Start it, as in the table above, wait a minute, and run `docker info` again.

The third asks for Compose, which Flisk needs. You should see `Docker Compose version` and a number, 2.20.2 or newer. If Docker does not know the command `compose`, the plugin is missing: Docker Desktop and OrbStack bring it, and for Colima see the step above.

## Then ask Flisk

```bash
flisk doctor
```

Look for `✓ Docker daemon is running` and `✓ Docker Compose plugin available`. If Docker is missing, Flisk prints `Docker is not installed` with a link to Docker's install page. If Docker is installed but off, it prints `Docker daemon is not running`, or `Colima is installed but not running` with the fix `Start Colima: colima start`. Doctor exits with code 1 when Docker or Tilt is missing, so a script that runs it stops there.

## If it does not work

- **`docker: command not found`.** Docker is not installed, or its folder is not on your `PATH`. Open a new terminal after installing.
- **`Cannot connect to the Docker daemon`.** The engine is off. Start it.
- **Docker Desktop starts, then stops.** On Windows, check that WSL 2 is installed. On a Mac, check Docker's system requirements for your macOS version.
- **Flisk says Docker is too old.** Flisk's README states Docker Engine 25 or newer and Compose 2.20.2 or newer. Update Docker.

Lab 60 does all of this with real commands. It is the next thing to do after the last lesson.
