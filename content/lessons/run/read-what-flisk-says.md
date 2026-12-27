---
title: Read what Flisk tells you
minutes: 9
icons: [flisk-cli]
sources:
  - [Troubleshooting, https://github.com/flisk-sh/flisk-cli/blob/main/docs/troubleshooting.md]
  - [Leaving Flisk, https://github.com/flisk-sh/flisk-cli/blob/main/docs/leaving-flisk.md]
  - [Adopt Flisk, https://github.com/flisk-sh/flisk-cli/blob/main/docs/adopt-flisk.md]
---
`flisk doctor` names most problems. These are the ones people read wrong.

## Start at the ✗

The output is long. Look for `✗` first, and then for the line that says how to repair it:

```text
✗ Tilt CLI not found
ℹ Fix: Install Tilt: curl -fsSL https://raw.githubusercontent.com/tilt-dev/tilt/master/scripts/install.sh | bash
  Verify: tilt version
⚠ 4 of 4 resources not generated yet:
✗ Doctor failed. Fix the items above, then run: flisk doctor
```

In this example, only the first line stops you. `ℹ` is its repair, with a command to see that it worked. `⚠` can wait: read it, and go on. The last line only counts the others together.

When many services are red, look for the one that the others wait for. Repair that one first. Often the rest turns green by itself.

## An address does not answer

| You see | It means | Do this |
| --- | --- | --- |
| 404 from Traefik | The gateway runs, but no running container has this address | Just started? Wait a minute and run `flisk doctor` again. The image may still be building |
| 502, 503 or 504 | The gateway knows the service, but its container does not answer | Read the log of that service |

## The website cannot reach the API

In a Docker stack, Flisk does not open the ports of your backends on your computer. So `http://localhost:4000` does not work, even when the API is healthy. All calls go through the gateway.

Read the address from `VITE_API_URL`. Flisk writes it for you: it takes the API named in `backendName`, and without that, the **first** backend in `dependsOn`.

## You use something shared without knowing it

- **A remote database.** Doctor warns when a value such as `DATABASE_URL` points outside your computer. Your tests could then change data that others use. It is only a warning. `flisk doctor --strict` fails on it, which is useful in a script. If the host is meant to be remote, list it in `allowedHosts` in `.flisk/project.json`.
- **One database for two checkouts.** Doctor warns when your main folder and a worktree use the same database name. Run `flisk down` in one of them and `flisk up` there again. A stack keeps the names it started with, so only a new start gives it its own.

## You want to stop using Flisk

`flisk eject` sounds like a way out, but it only writes a note, `EJECTED.md`, that says where the generated files are. It copies and converts nothing. Your own code and Dockerfiles never needed Flisk. Moving the rest to plain Compose is work by hand.

## You already have a Compose file

Go into the folder that holds your `compose.yaml`. (`my-shop` from this course has none, so there is nothing to import there.)

```bash
flisk import . --dry-run
```

This shows what Flisk would write: one `service.json` of the type `bring-your-own` for each Compose service. It does not guess which one is a website or a worker, and it names what it could not translate.
