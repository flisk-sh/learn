import { useEffect, useRef, useState } from 'react';
import { getJobs } from './api.js';
import { filterJobs } from './filter.js';
import { JobForm } from './JobForm.jsx';
import { JobList } from './JobList.jsx';

export function App() {
  const [jobs, setJobs] = useState([]);
  const [state, setState] = useState('loading');
  const [text, setText] = useState('');
  const searched = useRef(false);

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

  function search(event) {
    setText(event.target.value);
    // Once for each visit, not for every letter.
    if (!searched.current) window.flisk && window.flisk('jobs_searched');
    searched.current = true;
  }

  return (
    <main>
      <h1>Job tracker</h1>
      <p>These applications are examples. Everybody can read them, and only the owner can add one.</p>
      <div className="field">
        <label htmlFor="search">Search by company or role</label>
        <input id="search" type="search" value={text} onChange={search} />
      </div>
      <JobList jobs={filterJobs(jobs, text)} state={state} />
      <JobForm onAdded={added} />
    </main>
  );
}
