import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../layouts/AdminLayout';

const AdminPendingRefunds = () => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/refunds/pending?limit=50');
      setItems(res.data?.data || []);
      setTotal(res.data?.pagination?.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <AdminLayout>
      <div style={{ padding: '20px' }}>
        <h1>💰 Pending Refunds</h1>
        <div style={{ marginBottom: '20px' }}>
          <div style={{ padding: '12px', background: '#f3f4f6', borderRadius: '8px', display: 'inline-block' }}>
            Total pending: <strong>{total}</strong>
          </div>
        </div>
        {loading ? <div>Loading...</div> : items.length === 0 ? <div>No pending refunds</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f3f4f6' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Booking Type</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Patient</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Amount</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Refund Amount</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Refund Status</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.bookingId} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{i.bookingType}</td>
                  <td style={{ padding: '10px' }}>{i.patientName || '—'}</td>
                  <td style={{ padding: '10px' }}>₹{i.amount}</td>
                  <td style={{ padding: '10px' }}>₹{i.refundAmount}</td>
                  <td style={{ padding: '10px' }}>{i.refundStatus}</td>
                  <td style={{ padding: '10px' }}>{new Date(i.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminPendingRefunds;