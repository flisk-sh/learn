// The applications whose company or role contains the text. Capital letters make no difference.
export function filterJobs(jobs, text) {
  const wanted = text.trim().toLowerCase();
  return jobs.filter((job) => `${job.company} ${job.role}`.toLowerCase().includes(wanted));
}
