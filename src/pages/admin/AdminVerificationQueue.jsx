import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../layouts/AdminLayout';

const AdminVerificationQueue = () => {
  const [items, setItems] = useState([]);
  const [byTag, setByTag] = useState({});
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ type: 'all', page: 1, limit: 20 });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type && filters.type !== 'all') params.set('type', filters.type);
      params.set('page', filters.page);
      params.set('limit', filters.limit);
      const res = await api.get(`/admin/verification-queue?${params}`);
      setItems(res.data?.data || []);
      setByTag(res.data?.byTag || {});
      setTotal(res.data?.pagination?.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filters]);

  const verify = async (item) => {
    try {
      if (item.tag === 'caregiver') {
        await api.put(`/caregivers/admin/verify/${item.id}`, { status: 'approved' });
      } else if (item.tag === 'hospital') {
        await api.put(`/admin/hospitals/${item.id}/verify`);
      } else if (item.tag === 'ambulance') {
        await api.put(`/ambulance/admin/verify/${item.id}`, { status: 'approved' });
      }
      load();
    } catch (e) { alert('Verify failed: ' + (e.response?.data?.message || e.message)); }
  };

  const reject = async (item) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    try {
      if (item.tag === 'caregiver') {
        await api.put(`/caregivers/admin/verify/${item.id}`, { status: 'rejected', reason });
      } else if (item.tag === 'hospital') {
        await api.put(`/admin/hospitals/${item.id}/reject`, { reason });
      } else if (item.tag === 'ambulance') {
        await api.put(`/ambulance/admin/verify/${item.id}`, { status: 'rejected', reason });
      }
      load();
    } catch (e) { alert('Reject failed: ' + (e.response?.data?.message || e.message)); }
  };

  return (
    <AdminLayout>
      <div style={{ padding: '20px' }}>
        <h1>✅ Verification Queue</h1>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ padding: '12px', background: '#f3f4f6', borderRadius: '8px' }}>Total: <strong>{total}</strong></div>
          {Object.entries(byTag).map(([tag, count]) => (
            <div key={tag} style={{ padding: '12px', background: '#e0f2fe', borderRadius: '8px' }}>
              {tag}: <strong>{count}</strong>
            </div>
          ))}
        </div>
        <div style={{ marginBottom: '20px' }}>
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}>
            <option value="all">All tags</option>
            <option value="caregiver">Caregiver</option>
            <option value="hospital">Hospital</option>
            <option value="ambulance">Ambulance</option>
          </select>
        </div>
        {loading ? <div>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f3f4f6' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Tag</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Phone</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Created</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={`${i.tag}-${i.id}`} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{i.tag}</td>
                  <td style={{ padding: '10px' }}>{i.name}</td>
                  <td style={{ padding: '10px' }}>{i.email}</td>
                  <td style={{ padding: '10px' }}>{i.phone}</td>
                  <td style={{ padding: '10px' }}>{i.createdAt ? new Date(i.createdAt).toLocaleDateString() : '—'}</td>
                  <td style={{ padding: '10px' }}>
                    <button onClick={() => verify(i)} style={{ background: '#10b981', color: 'white', padding: '4px 10px', borderRadius: '4px', border: 'none', marginRight: '6px', cursor: 'pointer' }}>Verify</button>
                    <button onClick={() => reject(i)} style={{ background: '#ef4444', color: 'white', padding: '4px 10px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>Reject</button>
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

export default AdminVerificationQueue;