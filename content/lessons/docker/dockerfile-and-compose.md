---
title: A small Dockerfile and Compose
minutes: 6
icons: [package]
sources:
  - [Dockerfile reference, https://docs.docker.com/reference/dockerfile/]
  - [Compose file reference, https://docs.docker.com/reference/compose-file/]
  - [Docker Compose, https://docs.docker.com/compose/]
---
## A Dockerfile is the recipe of an image

Make a folder with a file `index.html` that holds `<h1>Hello</h1>`, and a file called `Dockerfile`:

```dockerfile
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY index.html /usr/share/nginx/html/index.html
```

- `FROM` names the image to start from. This one is the nginx web server in a version that does not run as root, the all-powerful user, so a mistake in it can do less harm. It listens on port 8080, not 80.
- `COPY` puts a file from your folder into the image.

Build it, and run it:

```bash
docker build -t learn-docker-web .
docker run -d --name learn-docker-web -p 127.0.0.1:8088:8080 learn-docker-web
```

The `.` at the end of `build` is the folder to send to Docker. You should see a final line about `naming to docker.io/library/learn-docker-web:latest`. Change `index.html`, and **build again**: an image does not change by itself.

Two more lines you will see in real Dockerfiles: `RUN` runs a command while building (installing packages), and `CMD` is the command that starts when a container runs. Docker keeps each line as a layer and reuses it when the line and everything above it did not change, so put what changes often at the bottom.

## Compose writes the `docker run` flags in a file

When an app needs a web server, a database and a volume, you do not want three long commands. A `compose.yaml` holds them:

```yaml
name: learn-docker
services:
  web:
    build: .
    image: learn-docker-web
    ports:
      - "127.0.0.1:8089:8080"
    volumes:
      - data:/data
volumes:
  data:
```

```bash
docker compose up -d --build   # build, create and start everything in the file
docker compose ps              # what runs
docker compose logs web        # the log of one service
docker compose down            # stop and remove what this file started
```

Everything that `docker compose` makes begins with the `name:` of the file, so `data` becomes the volume `learn-docker_data`. `docker compose down` removes only those. It leaves the volumes unless you add `-v`, and `-v` removes only the volumes of this file.

Compose is the layer Flisk uses. In a Flisk project you will not write this file: Flisk writes it for you from each `service.json`.
