import { fileURLToPath } from 'node:url';
import express from 'express';
import { checkJob, createJobs } from './jobs.js';
import { needPassword } from './password.js';

const PAGE = fileURLToPath(new URL('../dist', import.meta.url));

export function createApp({ password = process.env.APP_PASSWORD, learnCode = process.env.LEARN_CODE } = {}) {
  const app = express();
  const jobs = createJobs();
  app.disable('x-powered-by');

  app.get('/api/jobs', (req, res) => {
    res.json(jobs.all());
  });

  // The order matters: first the password, then the body.
  app.post('/api/jobs', needPassword(password), express.json({ limit: '10kb' }), (req, res) => {
    const { job, problems } = checkJob(req.body);
    if (problems) return res.status(400).json({ error: 'Some fields need a change.', problems });
    res.status(201).json(jobs.add(job));
  });

  // Flisk Learn reads this to see that the settings of this app are yours.
  app.get('/api/learn', (req, res) => {
    res.json({ code: learnCode ?? '' });
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'There is nothing at this address.' });
  });

  app.use(express.static(PAGE));

  // Four arguments make this the place where errors end up. It has to come last.
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : 'The server could not read the request.' });
  });

  return app;
}
