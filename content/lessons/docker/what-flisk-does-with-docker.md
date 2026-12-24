---
title: What Flisk does with Docker for you
minutes: 5
icons: [flisk-cli, package]
sources:
  - [How flisk up works, https://github.com/flisk-sh/flisk-cli/blob/main/docs/how-flisk-up-works.md]
  - [Troubleshooting, https://github.com/flisk-sh/flisk-cli/blob/main/docs/troubleshooting.md]
  - [Run without Docker, https://github.com/flisk-sh/flisk-cli/blob/main/docs/run-without-docker.md]
---
You write a `service.json` for each service. Flisk turns it into everything in the last four lessons.

## What happens when you run `flisk up`

1. **It checks your machine** (the same checks as `flisk doctor`): that Docker answers, that Tilt exists, that ports are free.
2. **It writes a Tiltfile** to `.flisk/.flisk-out/Tiltfile`, and the Compose files Tilt uses. These are generated. Do not edit them: `flisk config regenerate` writes them again.
3. **It starts Tilt**, and Tilt builds images and starts containers through Docker Compose: your services, a gateway (Traefik) and, if you ask for one, a database.
4. **It waits** until every service answers its health check, and prints the addresses.

So Docker is the engine, Compose is how containers are described, Tilt keeps them in step with your files, and Flisk writes it all.

## Ports and addresses

- Flisk wants ports 80 and 443 for its gateway. If they are busy it uses the next free ones, such as 8080 and 8443, and prints which. `FLISK_HTTP_PORT=80 flisk up` forces one.
- Your backends are **not** published on your computer. You reach them through the gateway, at an address such as `http://api.<project>.localhost:8080/...`. So `http://localhost:4000` does not work for a Docker stack, even when the service is healthy.
- Flisk binds its development ports to `127.0.0.1`, so only your computer reaches them. `flisk doctor` checks this.

## Reading what runs

```bash
flisk status       # services and their state
flisk logs -s api  # the last lines of one service (--tail 50 for fewer)
docker ps          # the same containers, as Docker sees them
```

The container names start with your project's name, so they are easy to tell from other work.

## Stopping and starting over

```bash
flisk down            # stops the stack
flisk down --purge    # also deletes this project's Docker volumes, networks and images
```

`--purge` deletes the database's files. It removes only objects that start with this project's name. Use it when you want a clean start, and not before you have checked that nothing in the database matters.

## No Docker at all

A small project does not need Docker. Give each service a `command` and `flisk up` runs it as an ordinary program. See the lesson "No Docker, and the values your app needs" in the course Run your app with Flisk.
