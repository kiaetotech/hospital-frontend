import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import './dietcare-v2.css';

export default function DietCareCorporate() {
  const [rows, setRows] = useState([]);
  const [organizationName, setOrganizationName] = useState('');
  const [programName, setProgramName] = useState('');
  const [summaries, setSummaries] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() {
    try {
      const response = await api.get('/dietcare/v2/corporate/programs');
      const programmes = response.data.data || []; setRows(programmes);
      const stats = {};
      await Promise.all(programmes.map(async row => { try { const summary = await api.get(`/dietcare/v2/corporate/programs/${row._id}/summary`); stats[row._id] = summary.data.data; } catch (_) { /* keep programme visible if aggregate endpoint is unavailable */ } }));
      setSummaries(stats);
    } catch (err) { setError(err.response?.data?.message || 'Corporate access unavailable.'); }
  }
  useEffect(() => { load(); }, []);
  async function create(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try { await api.post('/dietcare/v2/corporate/programs', { organizationName, programName }); setOrganizationName(''); setProgramName(''); setNotice('Programme created. Activate it to allow employee enrolment.'); await load(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to create programme.'); }
    finally { setBusy(false); }
  }
  async function changeStatus(id, status) {
    setBusy(true); setError('');
    try { await api.put(`/dietcare/v2/corporate/programs/${id}/status`, { status }); await load(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to update programme.'); }
    finally { setBusy(false); }
  }
  return <main className="dcv2">
    <header><h1>Corporate DietCare</h1><p>Manage nutrition programmes and aggregate enrolment. Employers do not receive individual employee food diaries, health metrics or consultation notes.</p></header>
    {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
    <section><h2>Create a programme</h2><form onSubmit={create}><label>Organization <input value={organizationName} onChange={event => setOrganizationName(event.target.value)} maxLength={160} required/></label><label>Programme name <input value={programName} onChange={event => setProgramName(event.target.value)} maxLength={160} required/></label><button disabled={busy || !organizationName.trim() || !programName.trim()}>{busy ? 'Saving…' : 'Create programme'}</button></form></section>
    <section><h2>Programmes</h2>{rows.length ? rows.map(row => <article key={row._id}><h3>{row.organizationName} – {row.programName}</h3><p>Status: {row.status}</p><p>Employee enrolments: {summaries[row._id]?.activeEmployees ?? '—'}</p>{row.enrollmentCode && <p><strong>Employee enrolment code:</strong> <code>{row.enrollmentCode}</code></p>}<label>Programme status <select value={row.status} disabled={busy} onChange={event => changeStatus(row._id, event.target.value)}><option value="draft">Draft</option><option value="active">Active</option><option value="paused">Paused</option><option value="closed">Closed</option></select></label></article>) : <p>No programmes created yet.</p>}</section>
    <small>Current corporate scope: programme creation, status control, employee self-enrolment and aggregate enrolment count. Payroll deductions, HRIS/SSO, corporate billing and clinical reporting require separate integrations.</small>
  </main>;
}
