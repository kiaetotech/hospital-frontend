import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { adminBookings, adminComplaints } from '../../services/adminApi';
import AdminLayout from '../../layouts/AdminLayout';

const TABS = [
  { key: 'bookings',      label: 'Bookings',      icon: '📋' },
  { key: 'complaints',    label: 'Complaints',    icon: '⚠️' },
  { key: 'reviews',       label: 'Reviews',       icon: '⭐' },
  { key: 'cancellations', label: 'Cancellations', icon: '🚫' },
];

const AdminOperations = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'bookings';
  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [bookings, setBookings] = useState({ data: [], pagination: {} });
  const [complaints, setComplaints] = useState({ data: [], pagination: {} });
  const [reviews, setReviews] = useState([]);
  const [cancellations, setCancellations] = useState({ data: [], pagination: {} });

  // Filters
  const [bookingFilters, setBookingFilters] = useState({ status: '', type: '', search: '', page: 1, limit: 20 });
  const [complaintFilters, setComplaintFilters] = useState({ status: '', type: '', page: 1, limit: 20 });
  const [cancellationFilters, setCancellationFilters] = useState({ page: 1, limit: 20 });

  // ─── Load Bookings ───
  const loadBookings = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = { page: bookingFilters.page, limit: bookingFilters.limit };
      if (bookingFilters.status) params.status = bookingFilters.status;
      if (bookingFilters.type) params.type = bookingFilters.type;
      if (bookingFilters.search) params.search = bookingFilters.search;
      const res = await adminBookings.getAll(params);
      setBookings({ data: res.data?.data || [], pagination: res.data?.pagination || {} });
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally { setLoading(false); }
  }, [bookingFilters]);

  // ─── Load Complaints ───
  const loadComplaints = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = { page: complaintFilters.page, limit: complaintFilters.limit };
      if (complaintFilters.status) params.status = complaintFilters.status;
      if (complaintFilters.type) params.type = complaintFilters.type;
      const res = await adminComplaints.getAll(params);
      setComplaints({ data: res.data?.data || [], pagination: res.data?.pagination || {} });
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally { setLoading(false); }
  }, [complaintFilters]);

  // ─── Load Reviews ───
  const loadReviews = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await api.get('/reviews?limit=50');
      setReviews(res.data?.data || []);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally { setLoading(false); }
  }, []);

  // ─── Load Cancellations ───
  const loadCancellations = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = { status: 'cancelled', page: cancellationFilters.page, limit: cancellationFilters.limit };
      const res = await adminBookings.getAll(params);
      setCancellations({ data: res.data?.data || [], pagination: res.data?.pagination || {} });
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally { setLoading(false); }
  }, [cancellationFilters]);

  // ─── Load on tab change ───
  useEffect(() => {
    if (tab === 'bookings') loadBookings();
    else if (tab === 'complaints') loadComplaints();
    else if (tab === 'reviews') loadReviews();
    else if (tab === 'cancellations') loadCancellations();
  }, [tab, loadBookings, loadComplaints, loadReviews, loadCancellations]);

  // ─── Tab switch — update URL ───
  const switchTab = (newTab) => {
    setTab(newTab);
    setSearchParams({ tab: newTab });
  };

  // ─── Actions ───
  const cancelBooking = async (id) => {
    const reason = prompt('Cancellation reason:');
    if (!reason) return;
    try {
      await adminBookings.cancel(id, { reason });
      alert('Booking cancelled');
      loadBookings();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  };

  const updateComplaintStatus = async (id, status) => {
    const resolution = prompt('Resolution notes (optional):') || '';
    try {
      await api.put(`/admin/complaints/${id}/status`, { status, resolution });
      alert('Complaint updated');
      loadComplaints();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      alert('Review deleted');
      loadReviews();
    } catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
  };

  return (
    <AdminLayout>
      <div style={{ padding: '20px' }}>
        <h1 style={{ marginBottom: '8px' }}>⚙️ Operations</h1>
        <p style={{ color: '#6b7485', marginBottom: '20px', fontSize: '13px' }}>
          Cross-tag operations — bookings, complaints, reviews, cancellations
        </p>

        {/* TABS */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #e4e8f0', paddingBottom: '8px' }}>
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => switchTab(t.key)}
              style={{
                padding: '8px 16px',
                background: tab === t.key ? '#172033' : 'transparent',
                color: tab === t.key ? 'white' : '#475569',
                border: 'none',
                borderRadius: '6px',
                fontWeight: tab === t.key ? 'bold' : 'normal',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ERROR */}
        {error && (
          <div style={{ background: '#fee2e2', color: '#dc2626', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {/* TAB CONTENT */}
        {tab === 'bookings' && (
          <BookingsTab
            data={bookings}
            filters={bookingFilters}
            setFilters={setBookingFilters}
            onReload={loadBookings}
            onCancel={cancelBooking}
            loading={loading}
          />
        )}

        {tab === 'complaints' && (
          <ComplaintsTab
            data={complaints}
            filters={complaintFilters}
            setFilters={setComplaintFilters}
            onReload={loadComplaints}
            onUpdateStatus={updateComplaintStatus}
            loading={loading}
          />
        )}

        {tab === 'reviews' && (
          <ReviewsTab
            reviews={reviews}
            onDelete={deleteReview}
            loading={loading}
          />
        )}

        {tab === 'cancellations' && (
          <CancellationsTab
            data={cancellations}
            filters={cancellationFilters}
            setFilters={setCancellationFilters}
            onReload={loadCancellations}
            loading={loading}
          />
        )}
      </div>
    </AdminLayout>
  );
};

// ─── BOOKINGS TAB ───
const BookingsTab = ({ data, filters, setFilters, onReload, onCancel, loading }) => (
  <div>
    <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
      <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
        <option value="no_show">No Show</option>
      </select>
      <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}>
        <option value="">All types</option>
        <option value="admission">Admission</option>
        <option value="opd">OPD</option>
        <option value="ambulance">Ambulance</option>
        <option value="caregiver">Caregiver</option>
        <option value="insurance">Insurance</option>
      </select>
      <input
        type="text"
        placeholder="Search (booking ID, patient, phone)"
        value={filters.search}
        onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
        style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc', minWidth: '250px' }}
      />
      <button onClick={onReload} style={{ padding: '8px 16px', background: '#172033', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Refresh</button>
    </div>

    {loading ? <div>Loading...</div> : data.data.length === 0 ? <div>No bookings found</div> : (
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f3f4f6' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>Booking ID</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Patient</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Phone</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Type</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Amount</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Payment</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Date</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.data.map((b) => (
            <tr key={b._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '10px', fontSize: '12px' }}>{b.bookingId}</td>
              <td style={{ padding: '10px' }}>{b.patientName || '—'}</td>
              <td style={{ padding: '10px' }}>{b.patientPhone || '—'}</td>
              <td style={{ padding: '10px' }}>{b.bookingType}</td>
              <td style={{ padding: '10px' }}>₹{(b.finalAmount || 0).toLocaleString('en-IN')}</td>
              <td style={{ padding: '10px' }}>{b.status}</td>
              <td style={{ padding: '10px' }}>{b.paymentStatus}</td>
              <td style={{ padding: '10px' }}>{b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—'}</td>
              <td style={{ padding: '10px' }}>
                {!['cancelled', 'completed', 'no_show'].includes(b.status) && (
                  <button onClick={() => onCancel(b._id)} style={{ background: '#ef4444', color: 'white', padding: '4px 10px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}

    {data.pagination && data.pagination.totalPages > 1 && (
      <div style={{ marginTop: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button onClick={() => setFilters({ ...filters, page: Math.max(1, filters.page - 1) })} disabled={filters.page <= 1}>Prev</button>
        <span>Page {data.pagination.currentPage || filters.page} of {data.pagination.totalPages}</span>
        <button onClick={() => setFilters({ ...filters, page: filters.page + 1 })} disabled={filters.page >= data.pagination.totalPages}>Next</button>
      </div>
    )}
  </div>
);

// ─── COMPLAINTS TAB ───
const ComplaintsTab = ({ data, filters, setFilters, onReload, onUpdateStatus, loading }) => (
  <div>
    <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
      <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
        <option value="">All statuses</option>
        <option value="open">Open</option>
        <option value="investigating">Investigating</option>
        <option value="resolved">Resolved</option>
        <option value="rejected">Rejected</option>
        <option value="escalated">Escalated</option>
      </select>
      <button onClick={onReload} style={{ padding: '8px 16px', background: '#172033', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Refresh</button>
    </div>

    {loading ? <div>Loading...</div> : data.data.length === 0 ? <div>No complaints found</div> : (
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f3f4f6' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>ID</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Patient</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Provider</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Category</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Description</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Priority</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.data.map((c) => (
            <tr key={c._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '10px', fontSize: '11px' }}>{c.complaintId || c._id.slice(-8)}</td>
              <td style={{ padding: '10px' }}>{c.patientId?.name || c.patientId || '—'}</td>
              <td style={{ padding: '10px' }}>{c.providerId?.name || c.providerId || '—'}</td>
              <td style={{ padding: '10px' }}>{c.category}</td>
              <td style={{ padding: '10px', fontSize: '12px', maxWidth: '200px' }}>{(c.description || '').slice(0, 60)}...</td>
              <td style={{ padding: '10px' }}>{c.status}</td>
              <td style={{ padding: '10px' }}>{c.priority}</td>
              <td style={{ padding: '10px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {['open', 'investigating'].includes(c.status) && (
                  <>
                    <button onClick={() => onUpdateStatus(c._id, 'investigating')} style={{ background: '#f59e0b', color: 'white', padding: '4px 8px', borderRadius: '4px', border: 'none', fontSize: '11px', cursor: 'pointer' }}>Investigate</button>
                    <button onClick={() => onUpdateStatus(c._id, 'resolved')} style={{ background: '#10b981', color: 'white', padding: '4px 8px', borderRadius: '4px', border: 'none', fontSize: '11px', cursor: 'pointer' }}>Resolve</button>
                    <button onClick={() => onUpdateStatus(c._id, 'rejected')} style={{ background: '#ef4444', color: 'white', padding: '4px 8px', borderRadius: '4px', border: 'none', fontSize: '11px', cursor: 'pointer' }}>Reject</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

// ─── REVIEWS TAB ───
const ReviewsTab = ({ reviews, onDelete, loading }) => (
  <div>
    {loading ? <div>Loading...</div> : reviews.length === 0 ? <div>No reviews found</div> : (
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f3f4f6' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>Reviewer</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Provider</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Rating</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Review</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Date</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '10px' }}>{r.userId?.name || r.patientName || '—'}</td>
              <td style={{ padding: '10px' }}>{r.providerId?.name || r.providerName || '—'}</td>
              <td style={{ padding: '10px' }}>{r.rating || '—'}</td>
              <td style={{ padding: '10px', maxWidth: '300px' }}>{(r.reviewText || r.comment || '').slice(0, 100)}...</td>
              <td style={{ padding: '10px' }}>{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}</td>
              <td style={{ padding: '10px' }}>
                <button onClick={() => onDelete(r._id)} style={{ background: '#ef4444', color: 'white', padding: '4px 10px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

// ─── CANCELLATIONS TAB ───
const CancellationsTab = ({ data, filters, setFilters, onReload, loading }) => (
  <div>
    <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
      <button onClick={onReload} style={{ padding: '8px 16px', background: '#172033', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Refresh</button>
    </div>

    {loading ? <div>Loading...</div> : data.data.length === 0 ? <div>No cancellations found</div> : (
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f3f4f6' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>Booking ID</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Patient</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Amount</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Reason</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Cancelled By</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Refund</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Date</th>
          </tr>
        </thead>
        <tbody>
          {data.data.map((b) => (
            <tr key={b._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '10px', fontSize: '11px' }}>{b.bookingId}</td>
              <td style={{ padding: '10px' }}>{b.patientName || '—'}</td>
              <td style={{ padding: '10px' }}>₹{(b.finalAmount || 0).toLocaleString('en-IN')}</td>
              <td style={{ padding: '10px' }}>{b.cancellation?.reason || '—'}</td>
              <td style={{ padding: '10px' }}>{b.cancellation?.cancelledBy || '—'}</td>
              <td style={{ padding: '10px' }}>₹{(b.cancellation?.refundAmount || 0).toLocaleString('en-IN')}</td>
              <td style={{ padding: '10px' }}>{b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

export default AdminOperations;