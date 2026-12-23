---
title: Images, containers and ports
minutes: 5
icons: [package]
sources:
  - [Docker overview, https://docs.docker.com/get-started/docker-overview/]
  - [docker run reference, https://docs.docker.com/reference/cli/docker/container/run/]
  - [Published ports, https://docs.docker.com/engine/network/port-publishing/]
---
An **image** is a recipe with everything a program needs, frozen. A **container** is one running copy of an image. Like a program and its running process: you can start ten containers from one image.

```bash
docker run --rm alpine:3.21 echo hello from a container
```

You should see `hello from a container`. Docker found the image `alpine:3.21` (it downloads it the first time), made a container, ran `echo` inside it, and `--rm` removed the container when the command ended.

## See what you have

```bash
docker images          # the recipes on this computer
docker ps              # containers that are running now
docker ps -a           # also the ones that stopped
```

The names in the last column of `docker ps` are the container names. Docker makes one up when you do not give `--name`.

## Ports: the one thing that confuses everyone

A container has its own network. A web server inside it listens on, say, port 80, but your browser cannot see that port until you **publish** it:

```bash
docker run -d --name learn-docker-web -p 127.0.0.1:8088:80 nginx:1.27-alpine
curl -s localhost:8088 | head -n 4
```

Read `-p 127.0.0.1:8088:80` from the right: port **80 inside** the container, port **8088 on your computer**, and only on `127.0.0.1`, which means only this computer. Without the `127.0.0.1:` part, other computers on your network can reach it as well.

You should see the first lines of nginx's welcome page. If you see `address already in use` or `port is already allocated`, something else uses 8088: choose another number on the left. The number on the right must be the one the program inside listens on.

Remove it when you are done, by name:

```bash
docker rm -f learn-docker-web
```

## Three habits

- **Always give a name** with `--name`, and start every name of your own with the same word, so you can tell your containers from other projects'.
- **`-d` runs it in the background.** Without it, the container stops when you press Ctrl+C.
- **A stopped container is not gone.** `docker ps -a` still lists it until you remove it.
