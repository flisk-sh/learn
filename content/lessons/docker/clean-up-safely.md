---
title: Clean up without harming other work
minutes: 5
icons: [package]
sources:
  - [Prune unused Docker objects, https://docs.docker.com/engine/manage-resources/pruning/]
  - [docker system df, https://docs.docker.com/reference/cli/docker/system/df/]
  - [Troubleshooting, https://github.com/flisk-sh/flisk-cli/blob/main/docs/troubleshooting.md]
---
Docker keeps everything until you remove it, so the disk fills. The danger is not the cleaning. It is cleaning something that **another project** needs. On one computer, all projects share one Docker.

## Look first

```bash
docker system df       # how much space images, containers, volumes and build cache use
docker ps -a           # every container, running or stopped
docker images          # every image
docker volume ls       # every volume
```

You should see a table with the rows `Images`, `Containers`, `Local Volumes` and `Build Cache`, each with a `RECLAIMABLE` column. Those are your numbers: ours were different from yours. These four commands only read.

## Remove by name

The safe way is to remove what you made, and to name it:

```bash
docker rm -f learn-docker-web          # one container
docker rmi learn-docker-web            # one image (Docker refuses when a container still uses it)
docker volume rm learn-docker-data     # one volume
docker compose down                    # what this compose.yaml started
```

For a Flisk project, `flisk down` is the same idea.

## The commands to be careful with

| Command | What it removes | Why it hurts |
| --- | --- | --- |
| `docker system prune` | Every stopped container, every unused network, every dangling image and unused build cache **on this computer** | A stopped container of another project is gone, and so is its cache |
| `docker system prune -a` | Also every image that no container uses now | Another project has to download and rebuild them |
| `docker system prune --volumes` | Also unused anonymous volumes | Data without a name goes without a question |
| `docker volume prune --all` | Every volume that no container uses at this moment | A database that is stopped looks "unused". Its data is gone for good |
| `docker rm -f $(docker ps -aq)` | Every container | All of them, even those that are not yours |
| `flisk down --purge` | This project's volumes, networks and images | Only this project's, but the database files go with them |

Docker's documentation says these commands apply to the whole daemon, and that they ask `Are you sure you want to continue? [y/N]` unless you pass `-f`. **Do not pass `-f`, and read the list before you type `y`.** A stopped database is the usual victim, because "not in use" and "not needed" are not the same.

If you must free space on a shared computer: run `docker system df`, remove your own names, then ask the others. Docker's docs let you limit a prune, for example `docker system prune --filter "until=24h"`, which only removes things older than a day. Try it only after you have read the preview.

## One more thing

A Docker engine on a Mac runs in a small virtual machine whose disk grows and does not shrink by itself. When `docker system df` says you freed space but the Mac does not, that is why. `flisk doctor` reports how big this disk file is on the Mac, next to how much Docker uses inside it. How to shrink it depends on your engine: read its documentation, and do not delete the disk file yourself, because your images and volumes are in it.
