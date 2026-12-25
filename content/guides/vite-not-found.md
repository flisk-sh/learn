---
title: '"vite: not found" when you deploy, and how to fix it'
description: "The build works on your computer and stops on the host with sh: 1: vite: not found. Find the cause with one command and repair it, also in Docker."
course: node-react
sources:
  - [npm ci, https://docs.npmjs.com/cli/v12/commands/npm-ci/]
  - [npm config, https://docs.npmjs.com/misc/config/]
---
**The host did not install Vite.** Most often `NODE_ENV` is `production` there. npm then leaves out the dev dependencies, and Vite is one of them. Change the install command of the host to this:

```bash
npm ci --include=dev
```

If the host does not let you change that command, set a variable in its settings instead: `NPM_CONFIG_INCLUDE` with the value `dev`. Both were tried with `NODE_ENV=production`, and the build went through.

Every cause on this page was made on purpose on 2026-12-25, with npm 10, Node.js 22 and Vite 8, and then repaired.

## See it on your own computer

These commands do what the host does. The last one stops with `vite: not found`:

```bash
rm -rf node_modules
NODE_ENV=production npm ci
npm run build
```

To get your packages back, run `npm ci`.

## Find your cause

Ask npm where Vite is, on the host if you can, before the build:

```bash
npm ls vite
```

| What you find | What to do |
| --- | --- |
| `(empty)`, and `package.json` has Vite under `devDependencies` | The dev dependencies were left out. Use `npm ci --include=dev`, and look for `--omit=dev` in your own commands |
| `(empty)`, and `package.json` does not have Vite | It is only on your computer. Run `npm install --save-dev vite @vitejs/plugin-react` and commit `package.json` and `package-lock.json` |
| There is no folder `node_modules` | Nothing was installed. The host needs an install command before the build command |
| The React app is in a folder such as `web` | The install ran in another folder. Run `npm ci --prefix web` before the build |
| A version of Vite | It is there, and the command does not find it. Do not call `vite build` directly. Use `npm run build` or `npx vite build`, which look into `node_modules` |

## In a Dockerfile

`ENV NODE_ENV=production` above `RUN npm ci` gives the same error. Build in one stage with everything, and run in a second one without Vite:

```dockerfile
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci
COPY server ./server
COPY --from=build /app/dist ./dist
CMD ["npm", "start"]
```

This is for a [React app that an Express server sends](/guides/serve-react-from-express). Put `node_modules` and `dist` into `.dockerignore`, so that the ones from your computer do not get in.

## Two repairs that do not help

- **`npx vite build` without an install.** npx downloads Vite, and the build stops at the next package: `Cannot find package '@vitejs/plugin-react'`.
- **Moving only `vite` to `dependencies`.** The same thing happens, because the plugin is still a dev dependency. Moving every package of the build works, but then they are also on the server that runs your app.
