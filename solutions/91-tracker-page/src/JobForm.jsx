import { useId, useState } from 'react';
import { addJob } from './api.js';

function Field({ label, problem, onText, ...input }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} required aria-invalid={Boolean(problem)} aria-describedby={problem ? `${id}-problem` : undefined} onChange={(event) => onText(event.target.value)} {...input} />
      {problem && <span id={`${id}-problem`} className="problem">{problem}</span>}
    </div>
  );
}

export function JobForm({ onAdded }) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      onAdded(await addJob({ company, role }, password));
      setCompany('');
      setRole('');
    } catch (e) {
      setError(e);
    }
    setSending(false);
  }

  return (
    <form onSubmit={submit}>
      <h2>Add an application</h2>
      <Field label="Company" value={company} onText={setCompany} maxLength={80} problem={error?.problems?.company} />
      <Field label="Role" value={role} onText={setRole} maxLength={80} problem={error?.problems?.role} />
      <Field label="Password" value={password} onText={setPassword} type="password" autoComplete="current-password" />
      <button type="submit" disabled={sending}>{sending ? 'Adding...' : 'Add'}</button>
      {error && <p role="alert" className="problem">{error.message}</p>}
    </form>
  );
}
