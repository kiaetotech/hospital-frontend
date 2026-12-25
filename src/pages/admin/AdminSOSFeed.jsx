import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../layouts/AdminLayout';

const AdminSOSFeed = () => {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({ active: 0, acknowledged: 0, resolvedToday: 0 });
  const [status, setStatus] = useState('active');

  const load = async () => {
    try {
      const [feedRes, statsRes] = await Promise.all([
        api.get(`/sos/admin/feed?status=${status}`),
        api.get('/sos/admin/stats'),
      ]);
      setAlerts(feedRes.data?.data || []);
      setStats(statsRes.data?.data || {});
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [status]);

  const acknowledge = async (id) => {
    try {
      await api.put(`/sos/${id}/acknowledge`);
      load();
    } catch (e) { alert('Failed'); }
  };

  const resolve = async (id, isFalseAlarm = false) => {
    const notes = prompt('Resolution notes:');
    if (notes === null) return;
    try {
      await api.put(`/sos/${id}/resolve`, { status: isFalseAlarm ? 'false_alarm' : 'resolved', resolutionNotes: notes });
      load();
    } catch (e) { alert('Failed'); }
  };

    return (
    <AdminLayout>
      <div style={{ padding: '20px' }}>
      <h1>🆘 SOS Live Feed</h1>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <div style={{ padding: '12px', background: '#fee', borderRadius: '8px' }}>Active: {stats.active}</div>
        <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px' }}>Acknowledged: {stats.acknowledged}</div>
        <div style={{ padding: '12px', background: '#dcfce7', borderRadius: '8px' }}>Resolved Today: {stats.resolvedToday}</div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Active</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
          <option value="all">All</option>
        </select>
      </div>

      {alerts.length === 0 ? <div>No SOS alerts</div> : alerts.map(a => (
        <div key={a._id} style={{ background: a.status === 'active' ? '#fee2e2' : '#f3f4f6', padding: '16px', borderRadius: '8px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <strong>🆘 {a.userName} ({a.userType})</strong>
              <div>📞 {a.userPhone || 'No phone'}</div>
              <div>📍 {a.location?.lat}, {a.location?.lng}</div>
              <div>📅 {new Date(a.createdAt).toLocaleString()}</div>
              <div>Status: <strong>{a.status}</strong></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {a.status === 'active' && <button onClick={() => acknowledge(a._id)}>Acknowledge</button>}
              {a.status !== 'resolved' && a.status !== 'false_alarm' && (
                <>
                  <button onClick={() => resolve(a._id, false)}>Resolve</button>
                  <button onClick={() => resolve(a._id, true)}>False Alarm</button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
      </div>
    </AdminLayout>
  );
};

export default AdminSOSFeed;