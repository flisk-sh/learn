import { useEffect, useState } from 'react';
import { getJobs } from './api.js';
import { JobForm } from './JobForm.jsx';
import { JobList } from './JobList.jsx';

export function App() {
  const [jobs, setJobs] = useState([]);
  const [state, setState] = useState('loading');

  useEffect(() => {
    const stop = new AbortController();
    getJobs(stop.signal)
      .then((list) => { setJobs(list); setState('ready'); })
      .catch(() => { if (!stop.signal.aborted) setState('error'); });
    return () => stop.abort();
  }, []);

  function added(job) {
    setJobs((list) => [...list, job]);
    // Counts that an application was added. It sends the name of the event, never the company or the role.
    window.flisk && window.flisk('job_added');
  }

  return (
    <main>
      <h1>Job tracker</h1>
      <p>These applications are examples. Everybody can read them, and only the owner can add one.</p>
      <JobList jobs={jobs} state={state} />
      <JobForm onAdded={added} />
    </main>
  );
}
