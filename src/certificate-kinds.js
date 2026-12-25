// Certificates for a finished project (docs/adr/0022), by course id. A course page shows the panel when its id is here, so a
// course needs no change to its own files. badges.flisk.si has a page for each kind too (flisk-sh/badges, src/learn.mjs).
export const CERTIFICATES = {
  'node-react': {
    title: 'Node.js and React on Flisk',
    repo: 'job-tracker', // the name the course uses; the learner may choose another
    picture: 'What you finish with: a certificate for a working Node.js and React app', // of web/og/<course>.png, for a shared link
    version: '1', // of the check below; a new number when what is checked changes
  },
};
