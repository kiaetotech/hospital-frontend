import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const TABS = [
  { key: 'overview',   label: 'Overview',    path: '/admin/reports' },
  { key: 'by-tag',     label: 'Tag-wise',    path: '/admin/reports/tag-wise' },
  { key: 'by-state',   label: 'State-wise',  path: '/admin/reports/state-wise' },
  { key: 'by-city',    label: 'City-wise',   path: '/admin/reports/city-wise' },
  { key: 'by-provider', label: 'Provider-wise', path: '/admin/reports/provider-wise' },
];

const RANGES = [
  { key: '7d',  label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: '90d', label: 'Last 90 days' },
  { key: 'all', label: 'All time' },
];

const fmtNum = (n) => new Intl.NumberFormat('en-IN').format(Math.round(Number(n) || 0));
const fmtCur = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n) || 0);

const card = { background: 'white', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #2563eb' };
const th = { padding: '10px', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', borderBottom: '2px solid #e5e7eb' };
const td = { padding: '10px', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' };

const AdminReports = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const path = location.pathname;
  const activeTab = TABS.find((t) => path === t.path || path.startsWith(t.path + '/'))?.key || 'overview';

  const [range, setRange] = useState('30d');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    setData(null);

    const endpoint = activeTab === 'overview'
      ? `/admin/reports/overview?range=${range}`
      : activeTab === 'by-provider'
        ? `/admin/reports/by-provider?range=${range}&limit=50`
        : `/admin/reports/${activeTab}?range=${range}`;

    api.get(endpoint)
      .then((res) => { if (mounted) setData(res.data?.data || null); })
      .catch((e) => { if (mounted) setError(e.response?.data?.message || e.message || 'Failed to load'); })
      .finally(() => { if (mounted) setLoading(false); });

    return () => { mounted = false; };
  }, [activeTab, range]);

  const goTab = (t) => navigate(t.path + (range !== '30d' ? '' : ''));

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)', borderRadius: '16px', padding: '2rem', color: 'white', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>📊 Admin Reports</h1>
        <p style={{ opacity: 0.9 }}>State, city, provider and service-wise insights for sector improvement</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {TABS.map((t) => (
          <button key={t.key} onClick={() => goTab(t)}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === t.key ? 'bold' : 'normal',
              backgroundColor: activeTab === t.key ? '#2563eb' : 'transparent',
              color: activeTab === t.key ? 'white' : '#1e293b',
              border: activeTab === t.key ? 'none' : '1px solid #e5e7eb',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Range selector */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>Range:</span>
        {RANGES.map((r) => (
          <button key={r.key} onClick={() => setRange(r.key)}
            style={{
              padding: '0.35rem 0.9rem', borderRadius: '999px', cursor: 'pointer', fontSize: '0.8rem',
              backgroundColor: range === r.key ? '#10b981' : '#f3f4f6',
              color: range === r.key ? 'white' : '#374151',
              border: 'none',
            }}>
            {r.label}
          </button>
        ))}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>Loading…</div>}
      {error && <div style={{ background: '#fee2e2', color: '#dc2626', padding: '1rem', borderRadius: '8px' }}>⚠️ {error}</div>}

      {!loading && !error && data && activeTab === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={card}><p style={{ color: '#6b7280', fontSize: '0.8rem' }}>Total Bookings</p><p style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{fmtNum(data.totals?.bookings)}</p></div>
            <div style={{ ...card, borderLeftColor: '#10b981' }}><p style={{ color: '#6b7280', fontSize: '0.8rem' }}>Revenue</p><p style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#10b981' }}>{fmtCur(data.totals?.revenue)}</p></div>
            <div style={{ ...card, borderLeftColor: '#f59e0b' }}><p style={{ color: '#6b7280', fontSize: '0.8rem' }}>Commission</p><p style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#f59e0b' }}>{fmtCur(data.totals?.commission)}</p></div>
            <div style={{ ...card, borderLeftColor: '#8b5cf6' }}><p style={{ color: '#6b7280', fontSize: '0.8rem' }}>Active Providers</p><p style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{fmtNum(data.totals?.activeProviders)}</p></div>
            <div style={{ ...card, borderLeftColor: '#ec4899' }}><p style={{ color: '#6b7280', fontSize: '0.8rem' }}>Users</p><p style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{fmtNum(data.totals?.activeUsers)}</p></div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            <div style={card}>
              <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Recent (7 days)</p>
              <p style={{ fontSize: '0.9rem', color: '#374151' }}>This week: <strong>{fmtNum(data.recent?.last7Days)}</strong> bookings</p>
              <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>Previous week: {fmtNum(data.recent?.previous7Days)} bookings</p>
            </div>
            <div style={card}>
              <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Top Cities</p>
              {(data.topCities || []).length === 0 ? <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>No city data in this range</p> : (
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.9rem' }}>
                  {data.topCities.map((c, i) => <li key={i}>{c.city} — {fmtNum(c.bookings)} bookings</li>)}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {!loading && !error && data && activeTab === 'by-tag' && (
        <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={th}>Service Tag</th><th style={th}>Bookings</th><th style={th}>Revenue</th><th style={th}>Avg Value</th><th style={th}>Cancelled</th></tr></thead>
            <tbody>
              {(data.rows || []).length === 0 ? <tr><td colSpan={5} style={{ ...td, textAlign: 'center', color: '#9ca3af' }}>No data for this range</td></tr> :
                data.rows.map((r, i) => (
                  <tr key={i}>
                    <td style={{ ...td, fontWeight: 'bold', textTransform: 'capitalize' }}>{r.tag}</td>
                    <td style={td}>{fmtNum(r.bookings)}</td>
                    <td style={td}>{fmtCur(r.revenue)}</td>
                    <td style={td}>{fmtCur(r.avgValue)}</td>
                    <td style={{ ...td, color: r.cancelled > 0 ? '#dc2626' : '#6b7280' }}>{fmtNum(r.cancelled)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && data && activeTab === 'by-state' && (
        <div>
          <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr><th style={th}>State</th><th style={th}>Bookings</th><th style={th}>Revenue</th></tr></thead>
              <tbody>
                {(data.rows || []).length === 0 ? <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: '#9ca3af' }}>No data for this range</td></tr> :
                  data.rows.map((r, i) => (
                    <tr key={i}>
                      <td style={{ ...td, fontWeight: 'bold', textTransform: 'capitalize' }}>{r.state}</td>
                      <td style={td}>{fmtNum(r.bookings)}</td>
                      <td style={td}>{fmtCur(r.revenue)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {data.note && <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.75rem' }}>ℹ️ {data.note}</p>}
        </div>
      )}

      {!loading && !error && data && activeTab === 'by-city' && (
        <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={th}>City</th><th style={th}>Bookings</th><th style={th}>Revenue</th></tr></thead>
            <tbody>
              {(data.rows || []).length === 0 ? <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: '#9ca3af' }}>No data for this range</td></tr> :
                data.rows.map((r, i) => (
                  <tr key={i}>
                    <td style={{ ...td, fontWeight: 'bold', textTransform: 'capitalize' }}>{r.city}</td>
                    <td style={td}>{fmtNum(r.bookings)}</td>
                    <td style={td}>{fmtCur(r.revenue)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && data && activeTab === 'by-provider' && (
        <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={th}>Provider</th><th style={th}>Type</th><th style={th}>Bookings</th><th style={th}>Revenue</th><th style={th}>Avg Value</th></tr></thead>
            <tbody>
              {(data.rows || []).length === 0 ? <tr><td colSpan={5} style={{ ...td, textAlign: 'center', color: '#9ca3af' }}>No provider data for this range (bookings must carry providerId)</td></tr> :
                data.rows.map((r, i) => (
                  <tr key={i}>
                    <td style={{ ...td, fontWeight: 'bold' }}>{r.name}</td>
                    <td style={{ ...td, textTransform: 'capitalize' }}>{r.type}</td>
                    <td style={td}>{fmtNum(r.bookings)}</td>
                    <td style={td}>{fmtCur(r.revenue)}</td>
                    <td style={td}>{fmtCur(r.avgValue)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminReports;