---
title: What a Tiltfile is, and what live update does
minutes: 6
icons: [live-preview]
sources:
  - [Tiltfile concepts, https://docs.tilt.dev/tiltfile_concepts.html]
  - [Local resources, https://docs.tilt.dev/local_resource.html]
  - [Live Update, https://docs.tilt.dev/tutorial/5-live-update.html]
  - [Docker Compose in Tilt, https://docs.tilt.dev/docker_compose.html]
---
A **Tiltfile** is a small program that tells Tilt what your project is made of. Tilt's docs say it is written in Starlark, a dialect of Python. Tilt runs it when it starts, and runs it again when the files it read change.

Each thing Tilt looks after is a **resource**: one service, one test, one command.

## The smallest one

A file called `Tiltfile`:

```python
local_resource('hello', cmd='echo hello from tilt')
```

```bash
tilt ci
```

You should see `hello from tilt`, and then `SUCCESS. All workloads are healthy.` `tilt ci` runs everything once, with no screen, and ends. Lab 61 does this for you.

`local_resource` runs a command on your computer. Without `serve_cmd`, Tilt runs it and expects it to end, like a job. With `serve_cmd`, Tilt starts a program and keeps it running, like a server:

```python
local_resource('web', serve_cmd='python3 -m http.server 8090')
```

## Tilt watches your files

Give a resource `deps`, a list of files. When one changes, Tilt runs its command again.

```python
local_resource('copy', cmd='cp message.txt out.txt', deps=['message.txt'])
```

Edit `message.txt`, save, and the log shows `1 File Changed: [message.txt]`. Nobody typed a command. This is the whole idea of Tilt: **you save a file, Tilt does the rest.**

## What live update is

For a service inside a container, "do the rest" normally means: build the image again, stop the old container, start the new one. That is slow.

**Live update** is a shortcut that Tilt's docs describe as updating the running container in place. Instead of a new image, Tilt copies the changed files into the container that already runs. This sample from Tilt's tutorial shows it:

```python
docker_build('tilt-avatar-api', context='.', dockerfile='./deploy/api.dockerfile',
  live_update=[
    sync('./api/', '/app/api/'),
    run('pip install -r /app/requirements.txt', trigger=['./api/requirements.txt']),
  ])
```

- `sync(from, to)` copies changed files from your folder to a path inside the container.
- `run(command, trigger=[...])` runs a command in the container, only when one of the trigger files changed.

Live update fits programs that reload their own code (a dev server such as Vite), and compiled ones with an extra step. **Never edit files inside the container by hand**: the next full build throws it all away.

## Where Compose comes in

Tilt can also look after a Docker Compose file. That is the way Flisk uses it: Tilt starts the containers that Compose describes, builds their images, and watches the files. You will not write a Tiltfile for a Flisk project. The next lesson says who does.
