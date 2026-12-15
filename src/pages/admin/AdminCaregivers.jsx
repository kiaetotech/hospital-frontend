import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const AdminCaregivers = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [caregivers, setCaregivers] = useState([]);
  const [pendingCaregivers, setPendingCaregivers] = useState([]);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({});
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRequestDocsModal, setShowRequestDocsModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [activeCaregiver, setActiveCaregiver] = useState(null);
  const [modalText, setModalText] = useState('');
  const [toast, setToast] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [settlementsLoading, setSettlementsLoading] = useState(false);
  const [commissionConfigs, setCommissionConfigs] = useState([]);
  const [commissionLoading, setCommissionLoading] = useState(false);
  const [disputes, setDisputes] = useState([]);
  const [disputesLoading, setDisputesLoading] = useState(false);
  const [newCommission, setNewCommission] = useState({ city: '', commissionRate: 10, minFee: 50, maxFee: 500 });
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [disputeModal, setDisputeModal] = useState(null);
  const prevUnreadTotalRef = useRef(0);
  const [unreadByCaregiver, setUnreadByCaregiver] = useState({});
  const [notesModalCaregiver, setNotesModalCaregiver] = useState(null);
  const [caregiverNotes, setCaregiverNotes] = useState([]);
  
  useEffect(() => {
  if (!localStorage.getItem('adminToken')) {
    navigate('/admin/login');
    return;
  }
  loadData();
}, [tab]);

useEffect(() => {
    const poll = async () => {
    try {
      const allRes = await api.get('/caregivers/admin/all');
      const list = allRes.data?.data || [];
      let total = 0;
      const countsMap = {};
      await Promise.all(list.map(async (c) => {
        try {
          const r = await api.get(`/caregivers/admin/${c.id}/notes/unread`);
          const count = r?.data?.count ?? r?.count ?? 0;
          console.log(`[poll] ${c.name}: ${count} unread`);
          total += count;
          if (count > 0) countsMap[c.id] = count;
        } catch (e) {}
      }));
      setUnreadByCaregiver(countsMap);
      if (total > prevUnreadTotalRef.current) {
        const diff = total - prevUnreadTotalRef.current;
        setToast(`🔔 ${diff} new caregiver repl${diff > 1 ? 'ies' : 'y'}`);
        setTimeout(() => setToast(null), 6000);
      }
      prevUnreadTotalRef.current = total;
    } catch (e) { console.error(e); }
  };
    poll();
  const interval = setInterval(poll, 30000);
  return () => clearInterval(interval);
}, []);

    const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'dashboard') {
        const res = await api.get('/caregivers/admin/stats');
        setStats(res.data?.data || {});
      } else if (tab === 'caregivers') {
        const pendingRes = await api.get('/caregivers/admin/pending');
        setPendingCaregivers(pendingRes.data?.data || []);
        const allRes = await api.get('/caregivers/admin/all');
        setCaregivers(allRes.data?.data || []);
      } else if (tab === 'services') {
        const res = await api.get('/caregivers/admin/services');
        setServices(res.data?.data || []);
      } else if (tab === 'settlements') {
        loadSettlements();
      } else if (tab === 'commission') {
        loadCommissionConfigs();
      } else if (tab === 'disputes') {
        loadDisputes();
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      if (tab === 'dashboard') {
        setStats({});
      }
    } finally {
      setLoading(false);
    }
  };

  const loadSettlements = async () => {
    setSettlementsLoading(true);
    try {
      const res = await api.get('/caregivers/admin/settlements');
      setSettlements(res.data?.data || []);
    } catch (e) { console.error(e); } finally { setSettlementsLoading(false); }
  };

  const loadCommissionConfigs = async () => {
    setCommissionLoading(true);
    try {
      const res = await api.get('/caregivers/admin/commission-config');
      setCommissionConfigs(res.data?.data || []);
    } catch (e) { console.error(e); } finally { setCommissionLoading(false); }
  };

  const loadDisputes = async () => {
    setDisputesLoading(true);
    try {
      const res = await api.get('/caregivers/admin/disputes');
      setDisputes(res.data?.data || []);
    } catch (e) { console.error(e); } finally { setDisputesLoading(false); }
  };

  const handleApproveSettlement = async (id) => {
    if (!window.confirm('Approve this settlement?')) return;
    try {
      await api.put(`/caregivers/admin/settlements/${id}/approve`, { notes: 'Approved by admin' });
      alert('Approved!'); loadSettlements();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  };

  const handlePaySettlement = async (id) => {
    if (!window.confirm('Mark this settlement as PAID?')) return;
    try {
      await api.put(`/caregivers/admin/settlements/${id}/pay`, {});
      alert('Marked as paid!'); loadSettlements();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  };

  const handleAddCommission = async () => {
    if (!newCommission.city || !newCommission.commissionRate) return alert('City and rate required');
    try {
      await api.post('/caregivers/admin/commission-config', newCommission);
      alert('Added!'); setShowCommissionModal(false);
      setNewCommission({ city: '', commissionRate: 10, minFee: 50, maxFee: 500 });
      loadCommissionConfigs();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  };

  const handleResolveDispute = async (bookingId, milestoneIndex, resolution, refundAmount, notes) => {
    try {
      await api.put(`/caregivers/admin/disputes/${bookingId}/resolve`, { milestoneIndex, resolution, refundAmount, notes });
      alert('Resolved!'); setDisputeModal(null); loadDisputes();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  }; 

    const verifyCaregiver = async (id, status, reason) => {
    try {
      await api.put(`/caregivers/admin/verify/${id}`, { status, reason });
      alert(`Caregiver ${status}!`);
      loadData();
    } catch (error) {
      alert('Failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const requestDocs = async () => {
    if (!modalText.trim()) return alert('Message is required');
    try {
      await api.put(`/caregivers/admin/${activeCaregiver.id}/request-docs`, { message: modalText.trim() });
      alert('Document request sent!');
      setShowRequestDocsModal(false);
      setModalText('');
      loadData();
    } catch (error) {
      alert('Failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const openNotesModal = async (c) => {
    setNotesModalCaregiver(c);
    try {
      const res = await api.get(`/caregivers/admin/${c.id}/notes`);
      setCaregiverNotes(res.data?.data?.adminVerificationNotes || []);
      await api.put(`/caregivers/admin/${c.id}/notes/read`);
      setUnreadByCaregiver((prev) => {
        const next = { ...prev };
        delete next[c.id];
        return next;
      });
      loadData();
    } catch (e) { alert('Failed: ' + e.message); }
  };

  const sendMessage = async () => {
    if (!modalText.trim()) return alert('Message is required');
    try {
      await api.post(`/caregivers/admin/${activeCaregiver.id}/message`, { message: modalText.trim() });
      alert('Message sent!');
      setShowMessageModal(false);
      setModalText('');
      loadData();
    } catch (error) {
      alert('Failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const submitReject = () => {
    if (!modalText.trim()) return alert('Rejection reason is required');
    verifyCaregiver(activeCaregiver.id, 'rejected', modalText.trim());
    setShowRejectModal(false);
    setModalText('');
  };

  const toggleAvailability = async (id, isAvailable) => {
    try {
      await api.put(`/caregivers/admin/${id}/availability`, { isAvailable: !isAvailable });
      alert(`Caregiver ${!isAvailable ? 'Available' : 'Unavailable'}!`);
      loadData();
    } catch (error) {
      alert('Failed: ' + error.message);
    }
  };

  const deleteCaregiver = async (id) => {
    if (window.confirm('Are you sure you want to delete this caregiver?')) {
      try {
        await api.delete(`/caregivers/admin/${id}`);
        alert('Caregiver deleted!');
        loadData();
      } catch (error) {
        alert('Failed: ' + error.message);
      }
    }
  };

  const buttonStyles = {
    approve: { padding: '0.4rem 1rem', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' },
    reject: { padding: '0.4rem 1rem', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' },
    toggle: { padding: '0.4rem 1rem', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' },
    delete: { padding: '0.4rem 1rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }
  };

  const specializationLabels = {
    elder_care: 'Elder Care',
    child_care: 'Child Care',
    patient_care: 'Patient Care',
    disability_care: 'Disability Care',
    post_surgery: 'Post-Surgery Care'
  };

    return (
    <>
      {toast && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 9999,
          backgroundColor: '#1e293b',
          color: 'white',
          padding: '0.75rem 1.25rem',
          borderRadius: '0.5rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
          fontWeight: '600',
          fontSize: '0.9rem',
        }}>
          {toast}
        </div>
      )}
      <div style={{ padding: '2rem', maxWidth: '1300px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      
      <div style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', borderRadius: '1rem', padding: '2rem', color: 'white', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>🏠 Caregivers Admin Panel</h1>
        <p style={{ opacity: 0.9 }}>Manage caregivers, services, and bookings</p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap', backgroundColor: 'white', padding: '0.5rem', borderRadius: '0.75rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        {[
  	{ id: 'dashboard', label: '📊 Dashboard' },
  	{ id: 'caregivers', label: '🏠 Caregivers' },
  	{ id: 'services', label: '📋 Services' },
        { id: 'settlements', label: '💰 Settlements' },
        { id: 'commission', label: '⚙️ Commission' },
        { id: 'disputes', label: '⚖️ Disputes' },
        { id: 'reports', label: '📈 Reports' },
  	].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: '0.75rem 1.25rem', backgroundColor: tab === t.id ? '#8b5cf6' : 'transparent', color: tab === t.id ? 'white' : '#1e293b', border: 'none', borderRadius: '0.5rem', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}>{t.label}</button>
        ))}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '3rem' }}><div style={{ fontSize: '2rem' }}>🔄</div><p>Loading...</p></div>}

      {tab === 'dashboard' && !loading && (
        <div>
          <h2 style={{ fontWeight: 'bold', marginBottom: '1.5rem', color: '#1e293b', fontSize: '1.3rem' }}>📊 Platform Statistics</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { label: 'Total Caregivers', value: stats.totalCaregivers || 0, color: '#8b5cf6', icon: '🏠' },
              { label: 'Pending Verifications', value: stats.pendingVerifications || 0, color: '#ef4444', icon: '⏳' },
              { label: 'Total Services', value: stats.totalServices || 0, color: '#10b981', icon: '📋' },
              { label: 'Total Bookings', value: stats.totalBookings || 0, color: '#f59e0b', icon: '📅' },
              { label: 'Revenue', value: `₹${((stats.totalRevenue || 0)).toLocaleString()}`, color: '#2563eb', icon: '💰' },
            ].map((stat, i) => (
              <div key={i} style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderTop: `4px solid ${stat.color}`, textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stat.icon}</div>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{stat.label}</p>
                <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: stat.color }}>{stat.value}</p>
              </div>
            ))}
          </div>
          <button onClick={loadData} style={{ padding: '0.75rem 2rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: 'bold', cursor: 'pointer' }}>🔄 Refresh</button>
        </div>
      )}

      {tab === 'caregivers' && !loading && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.3rem' }}>🏠 Caregivers ({caregivers.length})</h2>
            </div>

          {pendingCaregivers.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ color: '#f59e0b' }}>⏳ Pending Verification ({pendingCaregivers.length})</h3>
              {pendingCaregivers.map(c => (
                <div key={c.id} style={{ backgroundColor: '#fffbeb', borderRadius: '0.75rem', padding: '1rem', marginBottom: '0.5rem', border: '1px solid #fcd34d', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>
                      {c.name}
                      {unreadByCaregiver[c.id] > 0 && (
                        <span style={{
                          marginLeft: '0.5rem',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          fontSize: '0.7rem',
                          fontWeight: '700',
                          backgroundColor: '#ef4444',
                          color: 'white',
                        }}>
                          🔔 {unreadByCaregiver[c.id]}
                        </span>
                      )}
                    </h4>
                    <p style={{ color: '#64748b', fontSize: '0.85rem' }}>{specializationLabels[c.specialization] || c.specialization || 'N/A'} | 📞 {c.phone}</p>
                    <p style={{ color: '#64748b', fontSize: '0.85rem' }}>💰 ₹{c.hourlyRate}/hr | ₹{c.dailyRate}/day</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button onClick={() => verifyCaregiver(c.id, 'approved')} style={buttonStyles.approve}>✅ Approve</button>
<button onClick={() => { setActiveCaregiver(c); setModalText(''); setShowRejectModal(true); }} style={buttonStyles.reject}>❌ Reject</button>
<button onClick={() => { setActiveCaregiver(c); setModalText(''); setShowRequestDocsModal(true); }} style={{ ...buttonStyles.approve, backgroundColor: '#f59e0b' }}>📄 Request Docs</button>
<button onClick={() => { setActiveCaregiver(c); setModalText(''); setShowMessageModal(true); }} style={{ ...buttonStyles.approve, backgroundColor: '#3b82f6' }}>💬 Message</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {caregivers.map(c => (
            <div key={c.id} style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1rem', marginBottom: '0.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h4 style={{ fontWeight: 'bold' }}>
                  {c.name}
                  {unreadByCaregiver[c.id] > 0 && (
                    <span style={{
                      marginLeft: '0.5rem',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '9999px',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      backgroundColor: '#ef4444',
                      color: 'white',
                    }}>
                      🔔 {unreadByCaregiver[c.id]}
                    </span>
                  )}
                </h4>
                <p style={{ color: '#64748b', fontSize: '0.85rem' }}>{specializationLabels[c.specialization] || c.specialization || 'N/A'} | 📞 {c.phone}</p>
                <p style={{ color: '#64748b', fontSize: '0.85rem' }}>💰 ₹{c.hourlyRate}/hr | ₹{c.dailyRate}/day | ⭐ {c.rating || 'N/A'}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', backgroundColor: c.isActive ? '#dcfce7' : '#fee2e2', color: c.isActive ? '#166534' : '#dc2626' }}>
  {c.isActive ? '🟢 Available' : '🔴 Unavailable'}
</span>
                <button onClick={() => toggleAvailability(c.id, c.isActive)} style={buttonStyles.toggle}>
  		{c.isActive ? '⏸️ Unavailable' : '▶️ Available'}
		</button>
		<button onClick={() => openNotesModal(c)} style={{ ...buttonStyles.toggle, backgroundColor: '#64748b' }}>📜 Notes</button>
		<button onClick={() => { setActiveCaregiver(c); setModalText(''); setShowRequestDocsModal(true); }} style={{ ...buttonStyles.toggle, backgroundColor: '#f59e0b' }}>📄</button>
<button onClick={() => { setActiveCaregiver(c); setModalText(''); setShowMessageModal(true); }} style={{ ...buttonStyles.toggle, backgroundColor: '#3b82f6' }}>💬</button>
                <button onClick={() => deleteCaregiver(c.id)} style={buttonStyles.delete}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'services' && !loading && (
        <div>
          <h2 style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.3rem', marginBottom: '1.5rem' }}>📋 Services</h2>
          {services.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No services configured</p>
          ) : (
            services.map(s => (
              <div key={s._id} style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1rem', marginBottom: '0.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                <h4 style={{ fontWeight: 'bold' }}>{s.name}</h4>
                <p style={{ color: '#64748b', fontSize: '0.85rem' }}>{s.description}</p>
                <p style={{ color: '#64748b', fontSize: '0.85rem' }}>💰 ₹{s.price} | ⏱️ {s.duration} mins</p>
              </div>
            ))
          )}
        </div>
      )}

	      {tab === 'settlements' && !loading && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.3rem', margin: 0 }}>💰 Caregiver Settlements ({settlements.length})</h2>
            <button onClick={loadSettlements} style={{ padding: '0.5rem 1rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer' }}>🔄 Refresh</button>
          </div>
          {settlementsLoading ? <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</p> : settlements.length > 0 ? (
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '0.75rem', color: '#64748b' }}>Settlement ID</th>
                      <th style={{ padding: '0.75rem', color: '#64748b' }}>Amount</th>
                      <th style={{ padding: '0.75rem', color: '#64748b' }}>Status</th>
                      <th style={{ padding: '0.75rem', color: '#64748b' }}>Requested</th>
                      <th style={{ padding: '0.75rem', color: '#64748b' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settlements.map(s => (
                      <tr key={s._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontSize: '0.85rem' }}>{s.settlementId}</td>
                        <td style={{ padding: '0.75rem', fontWeight: '600' }}>₹{s.amount.toLocaleString()}</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span style={{ padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600', backgroundColor: s.status === 'settled' ? '#d1fae5' : s.status === 'processing' ? '#fef3c7' : s.status === 'failed' ? '#fecaca' : '#f1f5f9', color: s.status === 'settled' ? '#065f46' : s.status === 'processing' ? '#92400e' : s.status === 'failed' ? '#991b1b' : '#64748b' }}>
                            {s.status.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem', color: '#64748b' }}>{new Date(s.createdAt).toLocaleDateString('en-IN')}</td>
                        <td style={{ padding: '0.75rem' }}>
                          {s.status === 'pending' && <button onClick={() => handleApproveSettlement(s._id)} style={{ ...buttonStyles.approve, marginRight: '0.5rem' }}>✅ Approve</button>}
                          {s.status === 'processing' && <button onClick={() => handlePaySettlement(s._id)} style={{ ...buttonStyles.approve, backgroundColor: '#059669' }}>💸 Mark Paid</button>}
                          {s.status === 'settled' && <span style={{ color: '#059669', fontWeight: '600', fontSize: '0.85rem' }}>✅ Paid</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>💰</div>
              <p>No settlements yet</p>
            </div>
          )}
        </div>
      )}      

      {/* COMMISSION TAB */}
      {tab === 'commission' && !loading && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.3rem', margin: 0 }}>⚙️ Commission Config ({commissionConfigs.length})</h2>
            <button onClick={() => setShowCommissionModal(true)} style={{ padding: '0.5rem 1rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer' }}>+ Add Config</button>
          </div>
          {commissionLoading ? <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</p> : commissionConfigs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⚙️</div>
              <p>No commission configs — default 10% applies</p>
            </div>
          ) : (
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                    <th style={{ padding: '0.75rem', color: '#64748b' }}>City</th>
                    <th style={{ padding: '0.75rem', color: '#64748b' }}>Rate %</th>
                    <th style={{ padding: '0.75rem', color: '#64748b' }}>Min Fee</th>
                    <th style={{ padding: '0.75rem', color: '#64748b' }}>Max Fee</th>
                    <th style={{ padding: '0.75rem', color: '#64748b' }}>Active</th>
                  </tr>
                </thead>
                <tbody>
                  {commissionConfigs.map(c => (
                    <tr key={c._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem', fontWeight: '600' }}>{c.scopeValue || 'Global'}</td>
                      <td style={{ padding: '0.75rem' }}>{c.percentageRate || 0}%</td>
                      <td style={{ padding: '0.75rem' }}>₹{c.minFee || 0}</td>
                      <td style={{ padding: '0.75rem' }}>₹{c.maxFee || 0}</td>
                      <td style={{ padding: '0.75rem' }}>{c.isActive ? '✅' : '❌'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* DISPUTES TAB */}
      {tab === 'disputes' && !loading && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.3rem', margin: 0 }}>⚖️ Disputes ({disputes.length})</h2>
            <button onClick={loadDisputes} style={{ padding: '0.5rem 1rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '0.5rem', fontWeight: '600', cursor: 'pointer' }}>🔄 Refresh</button>
          </div>
          {disputesLoading ? <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</p> : disputes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⚖️</div>
              <p>No open disputes</p>
            </div>
          ) : (
            disputes.map(d => (
              <div key={`${d._id}-${d.milestoneIndex}`} style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '0.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div>
                    <h4 style={{ fontWeight: 'bold', margin: 0 }}>Booking #{d._id?.slice(-8)} — Milestone {d.milestoneIndex + 1}</h4>
                    <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>Amount: ₹{d.amount} | Patient: {d.patientName || 'N/A'}</p>
                  </div>
                  <button onClick={() => setDisputeModal(d)} style={{ ...buttonStyles.approve, backgroundColor: '#3b82f6' }}>🔍 Resolve</button>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#991b1b' }}>"{d.disputeReason}"</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reports' && !loading && (
        <div>
          <h2 style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.3rem', marginBottom: '1rem' }}>📈 Caregiver Reports</h2>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>📅 Daily Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
              {[
                { label: 'Total Bookings', value: stats.totalBookings || 0 },
                { label: 'Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}` },
                { label: 'Commission', value: `₹${(stats.commission || 0).toLocaleString()}` },
              ].map((item, i) => (
                <div key={i} style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                  <p style={{ color: '#64748b', fontSize: '0.85rem' }}>{item.label}</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
       )}
            {/* Reject Modal */}
      {showRejectModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', maxWidth: '500px', width: '95%' }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>❌ Reject {activeCaregiver?.name}</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.5rem' }}>This reason will be shown to the caregiver.</p>
            <textarea value={modalText} onChange={(e) => setModalText(e.target.value)} rows={4} placeholder="e.g., Government ID is expired. Please re-upload a valid ID." style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.95rem' }} />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={submitReject} style={{ ...buttonStyles.reject, flex: 1 }}>Confirm Reject</button>
              <button onClick={() => { setShowRejectModal(false); setModalText(''); }} style={{ padding: '0.75rem 2rem', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Request Docs Modal */}
      {showRequestDocsModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', maxWidth: '500px', width: '95%' }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>📄 Request Documents from {activeCaregiver?.name}</h3>
            <textarea value={modalText} onChange={(e) => setModalText(e.target.value)} rows={4} placeholder="e.g., Please re-upload your nursing certification — the image is blurry." style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.95rem' }} />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={requestDocs} style={{ ...buttonStyles.approve, flex: 1, backgroundColor: '#f59e0b' }}>Send Request</button>
              <button onClick={() => { setShowRequestDocsModal(false); setModalText(''); }} style={{ padding: '0.75rem 2rem', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Message Modal */}
      {showMessageModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', maxWidth: '500px', width: '95%' }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>💬 Message {activeCaregiver?.name}</h3>
            <textarea value={modalText} onChange={(e) => setModalText(e.target.value)} rows={4} placeholder="e.g., We received a complaint about your last booking. Please respond within 48 hours." style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.95rem' }} />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={sendMessage} style={{ ...buttonStyles.approve, flex: 1, backgroundColor: '#3b82f6' }}>Send Message</button>
              <button onClick={() => { setShowMessageModal(false); setModalText(''); }} style={{ padding: '0.75rem 2rem', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
            {/* Notes Modal */}
      {notesModalCaregiver && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', maxWidth: '600px', width: '95%', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 'bold', margin: 0 }}>📜 Notes — {notesModalCaregiver.name}</h3>
              <button onClick={() => setNotesModalCaregiver(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
            </div>
            {caregiverNotes.length > 0 ? caregiverNotes.map((n, i) => {
              const icon = n.action === 'request_docs' ? '📄' : n.action === 'reject' ? '❌' : n.action === 'approve' ? '✅' : n.action === 'caregiver_reply' ? '↩️' : '💬';
              const color = n.action === 'caregiver_reply' ? '#8b5cf6' : n.action === 'request_docs' ? '#f59e0b' : n.action === 'reject' ? '#ef4444' : n.action === 'approve' ? '#10b981' : '#3b82f6';
              return (
                <div key={i} style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', marginBottom: '0.5rem', borderLeft: `4px solid ${color}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: '600', color, fontSize: '0.85rem' }}>{icon} {n.action.replace('_', ' ').toUpperCase()}</span>
                    <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(n.createdAt).toLocaleString('en-IN')}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{n.note}</p>
                  {n.documentUrl && <a href={n.documentUrl} target="_blank" rel="noreferrer" style={{ color: '#3b82f6', fontSize: '0.85rem' }}>📎 Submitted document</a>}
                </div>
              );
            }) : <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>No notes yet</p>}
          </div>
        </div>
      )}

	      {/* Commission Add Modal */}
      {showCommissionModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', maxWidth: '500px', width: '95%' }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>⚙️ Add Commission Config</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input type="text" placeholder="City (empty = global)" value={newCommission.city} onChange={(e) => setNewCommission({ ...newCommission, city: e.target.value })} style={inputStyle} />
              <input type="number" placeholder="Commission Rate (%)" value={newCommission.commissionRate} onChange={(e) => setNewCommission({ ...newCommission, commissionRate: Number(e.target.value) })} style={inputStyle} />
              <input type="number" placeholder="Min Fee (₹)" value={newCommission.minFee} onChange={(e) => setNewCommission({ ...newCommission, minFee: Number(e.target.value) })} style={inputStyle} />
              <input type="number" placeholder="Max Fee (₹)" value={newCommission.maxFee} onChange={(e) => setNewCommission({ ...newCommission, maxFee: Number(e.target.value) })} style={inputStyle} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={handleAddCommission} style={{ ...buttonStyles.approve, flex: 1 }}>Save</button>
              <button onClick={() => setShowCommissionModal(false)} style={{ padding: '0.75rem 2rem', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Dispute Resolve Modal */}
      {disputeModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', padding: '2rem', maxWidth: '600px', width: '95%' }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>⚖️ Resolve Dispute</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>"{disputeModal.disputeReason}"</p>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Amount: ₹{disputeModal.amount}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button onClick={() => handleResolveDispute(disputeModal._id, disputeModal.milestoneIndex, 'release_full', 0, 'Released in full')} style={buttonStyles.approve}>✅ Release Full ₹{disputeModal.amount}</button>
              <button onClick={() => handleResolveDispute(disputeModal._id, disputeModal.milestoneIndex, 'refund_full', 0, 'Refunded to patient')} style={buttonStyles.reject}>❌ Refund Full ₹{disputeModal.amount}</button>
            </div>
            <button onClick={() => setDisputeModal(null)} style={{ width: '100%', marginTop: '1rem', padding: '0.75rem', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

       </div>
    </>
  );
};

const inputStyle = {
  padding: '0.6rem',
  borderRadius: '0.5rem',
  border: '1px solid #e2e8f0',
  fontSize: '0.9rem',
  width: '100%',
  backgroundColor: 'white'
};

export default AdminCaregivers;

