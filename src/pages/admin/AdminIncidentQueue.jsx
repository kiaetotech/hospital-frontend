import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../layouts/AdminLayout';

const AdminIncidentQueue = () => {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ open: 0, investigating: 0, resolved: 0, critical: 0 });
  const [filters, setFilters] = useState({ status: 'open', reportedType: '', category: '', severity: '' });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.set('status', filters.status);
      if (filters.reportedType) params.set('reportedType', filters.reportedType);
      if (filters.category) params.set('category', filters.category);
      if (filters.severity) params.set('severity', filters.severity);
      const [queueRes, statsRes] = await Promise.all([
        api.get(`/incidents/admin/queue?${params}`),
        api.get('/incidents/admin/stats'),
      ]);
      setIncidents(queueRes.data?.data || []);
      setStats(statsRes.data?.data || {});
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filters]);

  const resolve = async (id, action) => {
    const notes = prompt('Resolution notes:');
    if (!notes) return;
    const refundAmount = action === 'refund' ? Number(prompt('Refund amount (₹):') || 0) : 0;
    try {
      await api.put(`/incidents/${id}/resolve`, { action, notes, refundAmount });
      alert('Incident resolved');
      load();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  };

  const investigate = async (id) => {
    const note = prompt('Investigation note:');
    if (!note) return;
    try {
      await api.put(`/incidents/${id}/investigate`, { note });
      load();
    } catch (e) { alert('Failed'); }
  };

    return (
    <AdminLayout>
      <div style={{ padding: '20px' }}>
      <h1>🚨 Incident Queue</h1>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <div style={{ padding: '12px', background: '#fee', borderRadius: '8px' }}>Open: {stats.open}</div>
        <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px' }}>Investigating: {stats.investigating}</div>
        <div style={{ padding: '12px', background: '#dcfce7', borderRadius: '8px' }}>Resolved: {stats.resolved}</div>
        <div style={{ padding: '12px', background: '#fecaca', borderRadius: '8px' }}>Critical: {stats.critical}</div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All</option>
        </select>
        <select value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value })}>
          <option value="">All severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          <option value="safety">Safety</option>
          <option value="fraud">Fraud</option>
          <option value="abuse">Abuse</option>
          <option value="theft">Theft</option>
          <option value="misconduct">Misconduct</option>
          <option value="negligence">Negligence</option>
          <option value="harassment">Harassment</option>
        </select>
      </div>

      {loading ? <div>Loading...</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={{ padding: '10px', textAlign: 'left' }}>Severity</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Category</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Reporter → Reported</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Created</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map(i => (
              <tr key={i._id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px', color: i.severity === 'critical' ? '#dc2626' : i.severity === 'high' ? '#ea580c' : '#111' }}>{i.severity}</td>
                <td style={{ padding: '10px' }}>{i.category}</td>
                <td style={{ padding: '10px' }}>{i.reporterType} → {i.reportedType}</td>
                <td style={{ padding: '10px' }}>{i.status}</td>
                <td style={{ padding: '10px' }}>{new Date(i.createdAt).toLocaleDateString()}</td>
                <td style={{ padding: '10px' }}>
                  {i.status === 'open' && <button onClick={() => investigate(i._id)}>Investigate</button>}
                  {i.status !== 'resolved' && i.status !== 'dismissed' && (
                    <>
                      <button onClick={() => resolve(i._id, 'suspension')}>Suspend</button>
                      <button onClick={() => resolve(i._id, 'refund')}>Refund</button>
                      <button onClick={() => resolve(i._id, 'warning')}>Warn</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      </div>
    </AdminLayout>
  );
};

export default AdminIncidentQueue;