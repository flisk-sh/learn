// Answers the data, or throws an Error with a sentence for the person who looks at the page.
async function call(options) {
  const res = await fetch('/api/jobs', options);
  const body = await res.json().catch(() => null);
  if (res.ok && body) return body;
  const error = new Error(body?.error ?? `The server answered ${res.status}. Try again in a minute.`);
  error.problems = body?.problems ?? {};
  throw error;
}

export const getJobs = (signal) => call({ signal });

export const addJob = (job, password) => call({
  method: 'POST',
  headers: { 'content-type': 'application/json', authorization: `Bearer ${password}` },
  body: JSON.stringify(job),
});
