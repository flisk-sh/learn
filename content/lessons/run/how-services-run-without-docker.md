---
title: What Flisk does while your services run
minutes: 9
icons: [flisk-cli]
sources:
  - [Run without Docker, https://github.com/flisk-sh/flisk-cli/blob/main/docs/run-without-docker.md]
---
Without Docker, `flisk up` starts your services as normal programs and stays in the foreground. It watches them until you press Ctrl+C. Then it stops them all. `flisk down` in another window does the same.

## Before the start

Flisk checks first and refuses to start when something cannot work:

- A program that a `command` needs is not installed.
- A port is in use. Flisk names the program that holds it. Stop that program, or change the port in `service.json`.
- Two services have the same port, or `dependsOn` names a service that does not exist.

`flisk doctor` checks the same things for such a project. It looks only at what the services need, so it does not ask for Docker.

## When is a service ready?

| The service has | Flisk waits until |
| --- | --- |
| A `healthCheckPath` | that address answers |
| Only a `port` | the port accepts connections |
| Neither, such as a worker | the process still runs after a second |

Services start in the order of `dependsOn`, each after those that it needs.

## After the start

Flisk goes on checking. When a service fails its check several times in a row, `flisk status` shows it as **unhealthy**. Flisk does not start it again for that, unless you set `healthCheck.onFailure` to `restart`.

A process that **ends** is different: Flisk starts it again, with a longer wait each time. After many quick crashes it stops trying. A service that keeps crashing is in a **crash loop**. `flisk status --strict` fails then, even if the newest process answers at this moment.

## Break it on purpose

Use the project `hello-flisk` from the lesson before this one. In `services/api/server.js`, change `listen` to `lisen` and save. Run `flisk up`, and in a second terminal, in the same folder:

```bash
flisk status
```

You see this:

```text
Services:
  (no stack): 0/1 healthy
      ✗ api  error (crash-looping) (restarts: 6, last exit code: 1)
```

The first terminal says why. Among many lines, look for the one with `Error`, and for the file and line above it:

```text
api | file:///.../hello-flisk/services/api/server.js:6
api | TypeError: createServer(...).lisen is not a function
api | [flisk] exited with code 1; restarting in 0.25s
```

Repair the word, start again, and `flisk status` says `✓ api  ready`.

## Commands for one service or all

| Command | What it does |
| --- | --- |
| `flisk up --only web` | Starts `web` and everything that it depends on |
| `flisk restart api` | Starts `api` again |
| `flisk restart` | Starts every service again, in the order of `dependsOn` |

## Which value wins

For `"${NAME}"` in `env`, Flisk takes the first value that it finds: your shell, then the project's `.env`, then the `.env` next to the service, then the default in `${NAME:-default}`. So an old value in your shell can hide the one in your file.

A key that every developer needs, but nobody should share, goes under `secrets.generate`. Flisk makes a random value once, writes it into `.env`, and then leaves it alone.

## A project without any Flisk file

If a folder has a `package.json` with a `dev` or `start` script, and no Flisk or Compose setup, `flisk up` starts that script as one service. It does not install packages. When the script needs a program from a package that is missing, Flisk stops and shows you the command that installs it. When only your own code needs the package, the script starts and then fails with `Cannot find package`. Run `npm install`, and try again.
