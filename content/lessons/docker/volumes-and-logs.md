---
title: Volumes and logs
minutes: 5
icons: [package]
sources:
  - [Volumes, https://docs.docker.com/engine/storage/volumes/]
  - [docker logs, https://docs.docker.com/reference/cli/docker/container/logs/]
---
## Where files live

Files that a container writes are gone when you remove the container. Two ways to keep them:

| | A **volume** | A **bind mount** |
| --- | --- | --- |
| It is | A folder that Docker manages | A folder of your own computer |
| You write | `-v learn-docker-data:/data` | `-v "$PWD/site:/data"` |
| Good for | A database's files | Your source code, edited on your computer |

The part before the colon is on the outside, the part after it is the path inside the container. A name that is not a path is a volume.

```bash
docker volume create learn-docker-data
docker run --rm -v learn-docker-data:/data alpine:3.21 sh -c 'echo saved > /data/note.txt'
docker run --rm -v learn-docker-data:/data alpine:3.21 cat /data/note.txt
```

You should see `saved`. Two different containers read the same file, and the first one is already gone.

`docker volume ls` lists volumes. **A volume holds data that nothing else has.** A database in a Flisk stack lives in one, so never delete a volume that you did not make yourself.

## Reading what a container says

A program inside a container writes to its screen. Docker keeps that text.

```bash
docker logs learn-docker-web           # everything so far
docker logs --tail 20 learn-docker-web # the last 20 lines
docker logs -f learn-docker-web        # keep watching; Ctrl+C stops watching, not the container
```

Start with the last lines. The reason a container stopped is nearly always there. `docker ps -a` shows its status, such as `Exited (1) 2 minutes ago`: exit code 0 means it ended on purpose, any other number means it failed.

## Look inside

```bash
docker exec -it learn-docker-web sh
```

This opens a shell inside a running container. Type `exit` to leave. Use it to look, not to fix: a change you make inside is lost when the container is replaced.
