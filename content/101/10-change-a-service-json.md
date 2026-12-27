# Lab 10: Change a service.json

**Goal:** change how a service runs in its `service.json`, and see how Flisk finds what no longer fits.
**Time:** 10 minutes. **Previous:** [Lab 9](09-generated-files-and-drift.md). **Next:** [Lab 11](11-more-kinds-of-service.md).

## Steps

1. Open `services/shop/shop-web/service.json` in your editor and find this line. Flisk wrote it when you added the website, and it makes the website wait for the API:

   ```json
   "dependsOn": ["orders-api"],
   ```

   You change nothing here. A service with an empty list, `[]`, waits for nobody.

2. Open `services/shop/orders-api/service.json` and change the port from `4000` to `4100`:

   ```json
   "port": 4100,
   ```

   Keep the comma, or the file is no longer valid JSON.

3. Ask Flisk whether everything still fits together:

   ```bash
   flisk config verify
   ```

   It does not. The `Dockerfile` in the same folder still says `4000`.

4. Open `services/shop/orders-api/Dockerfile`, change `4000` to `4100` in its three places (`PORT`, `EXPOSE` and the health check), and verify again:

   ```bash
   flisk config verify
   ```

5. Preview the start:

   ```bash
   flisk up shop --dry-run
   ```

6. If the stack is running, apply the change:

   ```bash
   flisk up shop --force
   ```

   `--force` replaces this project's own Tilt run. It never stops another project's.

## You should see

The first `flisk config verify` names the file that disagrees, and the fix:

```text
❌ 1 port mismatch:
    services/shop/orders-api/service.json port 4100 disagrees with services/shop/orders-api/Dockerfile: PORT 4000 (expected 4100), EXPOSE 4000 (expected 4100), healthcheck 4000 (expected 4100)
```

The second one has no `❌`. If you have started the stack before, it also says that your edit is newer than the generated files:

```text
⚠️  Configuration issues found:
   - services/shop/orders-api/service.json: service.json changed since generated outputs were written (run flisk up)
```

The dry run still lists both services. `flisk resources --ports` now shows `orders-api` on port `4100`.

## What just happened

You changed a port in one place, and Flisk found the other place that knew the old one. On the next `flisk up` it writes everything it generates again: the Compose entry, the gateway routes and the health check. `dependsOn` makes Flisk start `orders-api` and wait for it to be healthy before it starts `shop-web`.

Compare this with the drift lab. A hand edit to a generated file is blocked. An edit to `service.json` is the supported way to change things, so Flisk accepts it and rebuilds the outputs.

## Try it yourself

- Put the port back to `4000` in `service.json` only, and run `flisk config verify` again. Then repair the `Dockerfile` too.
- Read the [service.json reference](https://github.com/flisk-sh/flisk-cli/blob/main/docs/service-json.md) for every field you can set.

## Ask your AI agent instead

```text
Change orders-api to use port 4100, in its service.json and its Dockerfile. Do not edit generated files. Then run flisk config verify and flisk up shop --dry-run and tell me what Flisk says.
```

## Checkpoint

- [ ] `flisk config verify` found the port that did not match, and is clean again.
- [ ] `flisk resources --ports` shows the new port.
- [ ] You can say what `dependsOn` in `shop-web` does.

## Stuck?

- **A JSON error:** check commas and quotes in the file you edited.
- **`dependsOn` name not found:** use the resource name exactly, lowercase with hyphens.
- **The old port still answers:** run `flisk up shop --force` so the new settings take effect.
