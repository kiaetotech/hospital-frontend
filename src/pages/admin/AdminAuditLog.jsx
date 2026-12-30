import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import AdminLayout from '../../layouts/AdminLayout';
import { periodToRange } from '../../utils/periodRange';

const AdminAuditLog = () => {
  const [searchParams] = useSearchParams();
  const period = searchParams.get('period') || '30d';

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ action: '', entityType: '', page: 1, limit: 50 });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.action) params.set('action', filters.action);
      if (filters.entityType) params.set('entityType', filters.entityType);
      const { from, to } = periodToRange(period);
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      params.set('page', filters.page);
      params.set('limit', filters.limit);
      const res = await api.get(`/admin/audit-log?${params}`);
      setLogs(res.data?.data || []);
      setTotal(res.data?.pagination?.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filters, period]);

  return (
    <AdminLayout>
      <div style={{ padding: '20px' }}>
        <h1>📋 Audit Log</h1>
        <div style={{ marginBottom: '20px' }}>
          <div style={{ padding: '12px', background: '#f3f4f6', borderRadius: '8px', display: 'inline-block' }}>
            Total entries: <strong>{total}</strong>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Filter by action"
            value={filters.action}
            onChange={(e) => setFilters({ ...filters, action: e.target.value, page: 1 })}
            style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <input
            type="text"
            placeholder="Filter by entity type"
            value={filters.entityType}
            onChange={(e) => setFilters({ ...filters, entityType: e.target.value, page: 1 })}
            style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
          />
        </div>
        {loading ? <div>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f3f4f6' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Admin</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Action</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Entity</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Time</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l._id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{l.adminEmail || '—'}</td>
                  <td style={{ padding: '10px' }}>{l.action}</td>
                  <td style={{ padding: '10px' }}>{l.entityType} {l.entityName || ''}</td>
                  <td style={{ padding: '10px' }}>{new Date(l.createdAt).toLocaleString()}</td>
                  <td style={{ padding: '10px' }}>{l.status || 'success'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminAuditLog;