---
title: No Docker, and the values your app needs
minutes: 8
icons: [flisk-cli]
sources:
  - [Run without Docker, https://github.com/flisk-sh/flisk-cli/blob/main/docs/run-without-docker.md]
  - [Environment, https://github.com/flisk-sh/flisk-cli/blob/main/docs/environment.md]
---
A small app does not need Docker. Give each service a `command` in its `service.json`, and `flisk up` starts it as a normal program on your computer.

```json
{
  "$schema": "https://flisk.sh/schema.service.json",
  "schemaVersion": 1,
  "appName": "api",
  "appType": "backend",
  "command": "node server.js",
  "port": 4000,
  "healthCheckPath": "/health"
}
```

- **One way to run.** A service has a `command`, or it has an `image` or a `dockerfile`. With both, Flisk refuses it and names the service.
- **Healthy means an answer below 400.** A page that answers 200 or a redirect counts. Until then, the services that list this one in `dependsOn` wait.
- **Flisk sets `PORT` itself**, from the `port` field. A `PORT` in `params` does not change it. For every other name, `env` wins over `params`.

## Where a value belongs

| Value | Where it goes | In git? |
| --- | --- | --- |
| A setting that is not secret | `params` in `service.json` | Yes |
| A secret | The project's `.env`, and only its **name** under `secrets` in `service.json` | Only the name |

A secret under `secrets.required` must have a value, or `flisk up` stops. A dry run stops too, so you learn it early. If the service can work without it, list it under `secrets.optional`.

## What Flisk does with your .env

When a newer Flisk needs another key, `flisk up` adds it. It never changes a value that is already there, so your database password stays the same.

For one run with other values, use `flisk up --env-file .env.integration`. That file **replaces** `.env`: the two are not mixed, and Flisk adds nothing to it. It must be inside the project folder, because the gateway sees only that folder.

A running stack keeps the file that it started with. To change to another one, run `flisk down` first, or add `--force`. Otherwise Flisk refuses and says why.
