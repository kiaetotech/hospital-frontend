import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../layouts/AdminLayout';

const AdminBulkSettlementPay = () => {
  const [settlements, setSettlements] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/settlements?status=pending&limit=100');
      setSettlements(res.data?.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const toggle = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const bulkPay = async () => {
    if (selected.length === 0) { alert('Select at least one settlement'); return; }
    setPaying(true);
    try {
      const res = await api.post('/admin/settlements/bulk-pay', { settlementIds: selected });
      const data = res.data?.data;
      alert(`Bulk pay: ${data?.success} succeeded, ${data?.failed} failed`);
      setSelected([]);
      load();
    } catch (e) { alert('Bulk pay failed: ' + (e.response?.data?.message || e.message)); }
    finally { setPaying(false); }
  };

  return (
    <AdminLayout>
      <div style={{ padding: '20px' }}>
        <h1>💸 Bulk Settlement Pay</h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <div>Pending settlements: <strong>{settlements.length}</strong></div>
          <button
            onClick={bulkPay}
            disabled={paying || selected.length === 0}
            style={{ background: '#10b981', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {paying ? 'Paying...' : `Pay ${selected.length} selected`}
          </button>
        </div>
        {loading ? <div>Loading...</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f3f4f6' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Select</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Settlement ID</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Provider Type</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Amount</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {settlements.map((s) => (
                <tr key={s._id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>
                    <input type="checkbox" checked={selected.includes(s._id)} onChange={() => toggle(s._id)} />
                  </td>
                  <td style={{ padding: '10px' }}>{s.settlementId}</td>
                  <td style={{ padding: '10px' }}>{s.providerType}</td>
                  <td style={{ padding: '10px' }}>₹{s.amount}</td>
                  <td style={{ padding: '10px' }}>{s.status}</td>
                  <td style={{ padding: '10px' }}>{new Date(s.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminBulkSettlementPay;