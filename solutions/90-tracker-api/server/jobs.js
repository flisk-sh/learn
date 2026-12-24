// Demo data only: everybody can read this list.
// It lives in the memory of the program, so it starts again with these three each time the server starts.
const DEMO = [
  { id: 1, company: 'Blue Door Coffee', role: 'Frontend developer', status: 'interview' },
  { id: 2, company: 'North Harbour Maps', role: 'Node.js developer', status: 'applied' },
  { id: 3, company: 'Paper Kite Studio', role: 'React developer', status: 'offer' },
];

export function createJobs() {
  const jobs = [...DEMO];
  return {
    all: () => jobs,
    add(job) {
      const added = { id: jobs.length + 1, ...job, status: 'applied' };
      jobs.push(added);
      return added;
    },
  };
}

const MAX = 80;

// Answers { job } when the input is good, or { problems } with one sentence for each wrong field.
export function checkJob(input) {
  const job = {};
  const problems = {};
  for (const field of ['company', 'role']) {
    const value = typeof input?.[field] === 'string' ? input[field].trim() : '';
    if (!value) problems[field] = `Write the ${field}.`;
    else if (value.length > MAX) problems[field] = `Use at most ${MAX} characters.`;
    else job[field] = value;
  }
  return Object.keys(problems).length ? { problems } : { job };
}
