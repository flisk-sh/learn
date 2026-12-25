export function JobList({ jobs, state }) {
  if (state === 'loading') return <p role="status">Loading the list...</p>;
  if (state === 'error') return <p role="alert">The list did not load. Reload the page to try again.</p>;
  if (jobs.length === 0) return <p>No applications here.</p>;
  return (
    <ul className="jobs">
      {jobs.map((job) => (
        <li key={job.id}>
          <strong>{job.company}</strong>
          <span>{job.role}</span>
          <em>{job.status}</em>
        </li>
      ))}
    </ul>
  );
}
