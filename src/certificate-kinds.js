// The certificates, by course id. A course page shows the panel when its id is here, so a course needs no change to its own files.
// badges.flisk.si has a page for each kind too (flisk-sh/badges, src/learn.mjs).
//   work 'app'   Learn opens the learner's live app (docs/adr/0022)
//   work 'test'  the short test at the end of a course whose labs Learn cannot check (docs/adr/0032): src/course-test.js
//   work 'labs'  Learn saw the lab steps pass (docs/adr/0031). Which steps those are comes from the labs: src/lab-certificates.js
// `version` is that of the check; a new number when what is checked changes.
export const CERTIFICATES = {
  'node-react': {
    work: 'app',
    title: 'Node.js and React on Flisk',
    repo: 'job-tracker', // the name the course uses; the learner may choose another
    picture: 'What you finish with: a certificate for a working Node.js and React app', // of web/og/<course>.png, for a shared link
    version: '1',
  },
  'first-code': { work: 'labs', title: 'First Program in JavaScript', version: '1' },
  run: { work: 'labs', title: 'Run an App with Flisk', version: '1' },
  platform: { work: 'labs', title: 'A Client Website on Flisk', version: '1' },
  sandboxes: { work: 'labs', title: 'Sandboxes for Agents', version: '1' },
  models: { work: 'labs', title: 'Working with AI Models', version: '1' },
  knowledge: { work: 'labs', title: 'Knowledge for AI Assistants', version: '1' },
  harness: { work: 'labs', title: 'The Agent Harness', version: '1' },
  reliable: { work: 'labs', title: 'Reliable AI Systems', version: '1' },
  deliver: { work: 'labs', title: 'AI for a Customer', version: '1' },
  agents: { work: 'test', title: 'Agents, Computers and Models', version: '1' },
  publish: { work: 'test', title: 'Publish and Get Found', version: '1' },
  change: { work: 'test', title: 'Change Things Safely', version: '1' },
  identity: { work: 'test', title: 'Sign-in and Connections', version: '1' },
  business: { work: 'test', title: 'Flisk Business for Owners', version: '1' },
  docker: { work: 'test', title: 'Docker Basics for Flisk', version: '1' },
  tilt: { work: 'test', title: 'Tilt Basics for Flisk', version: '1' },
  cloudflare: { work: 'test', title: 'Cloudflare Workers Basics', version: '1' },
  'claude-projects': { work: 'test', title: 'Working with Claude Projects', version: '1' },
};
