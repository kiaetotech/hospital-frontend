import React, { useState } from 'react';
import api from '../services/api';

const CATEGORIES = [
  { value: 'safety', label: 'Safety — threat or danger' },
  { value: 'misconduct', label: 'Misconduct — unprofessional behavior' },
  { value: 'fraud', label: 'Fraud — financial deception' },
  { value: 'abuse', label: 'Abuse — physical or verbal' },
  { value: 'theft', label: 'Theft — missing property' },
  { value: 'negligence', label: 'Negligence — poor care' },
  { value: 'harassment', label: 'Harassment — inappropriate behavior' },
  { value: 'other', label: 'Other' },
];

const IncidentReportModal = ({ reportedId, reportedType, bookingId, bookingType, onClose }) => {
  const [category, setCategory] = useState('misconduct');
  const [severity, setSeverity] = useState('medium');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (description.trim().length < 10) {
      setError('Please describe the incident (at least 10 characters)');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/incidents', {
        reportedId,
        reportedType,
        bookingId,
        bookingType,
        category,
        severity,
        description: description.trim(),
      });
      alert('Incident reported. Admin will review and take action.');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
      <div style={{ background: 'white', padding: '24px', borderRadius: '12px', maxWidth: '500px', width: '90%' }}>
        <h2 style={{ marginBottom: '16px' }}>🚨 Report an Incident</h2>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Severity</label>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} placeholder="Describe what happened..." style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc', resize: 'vertical' }} />
        </div>

        {error && <div style={{ color: '#dc2626', marginBottom: '12px' }}>{error}</div>}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={submit} disabled={loading} style={{ flex: 1, background: '#dc2626', color: 'white', padding: '10px', borderRadius: '8px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
          <button onClick={onClose} style={{ flex: 1, background: '#e5e7eb', padding: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default IncidentReportModal;