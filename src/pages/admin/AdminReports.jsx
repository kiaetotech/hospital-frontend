import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { periodToReportRange } from '../../utils/periodRange';

const TABS = [
  { key: 'overview',    label: 'Overview',    path: '/admin/reports' },
  { key: 'by-tag',      label: 'Tag-wise',    path: '/admin/reports/tag-wise' },
  { key: 'by-state',    label: 'State-wise',  path: '/admin/reports/state-wise' },
  { key: 'by-city',     label: 'City-wise',   path: '/admin/reports/city-wise' },
  { key: 'by-provider', label: 'Provider-wise', path: '/admin/reports/provider-wise' },
];

const fmtNum = (n) => new Intl.NumberFormat('en-IN').format(Math.round(Number(n) || 0));
const fmtCur = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n) || 0);

const card = { background: 'white', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #2563eb' };
const th = { padding: '10px', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', borderBottom: '2px solid #e5e7eb' };
const td = { padding: '10px', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' };

const AdminReports = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const path = location.pathname;
  const activeTab = TABS.find((t) => path === t.path || path.startsWith(t.path + '/'))?.key || 'overview';

  const state = searchParams.get('state') || 'All States';
  const city = searchParams.get('city') || 'All Cities';
  const tag = searchParams.get('tag') || 'all';
  const period = searchParams.get('period') || '30d';
  const range = periodToReportRange(period);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    setData(null);

    const qs = new URLSearchParams();
    qs.set('range', range);
    if (state !== 'All States') qs.set('state', state);
    if (city !== 'All Cities') qs.set('city', city);
    if (tag !== 'all') qs.set('tag', tag);

    const endpoint = activeTab === 'by-provider'
      ? `/admin/reports/by-provider?${qs.toString()}&limit=50`
      : `/admin/reports/${activeTab}?${qs.toString()}`;

    api.get(endpoint)
      .then((res) => { if (mounted) setData(res.data?.data || null); })
      .catch((e) => { if (mounted) setError(e.response?.data?.message || e.message || 'Failed to load'); })
      .finally(() => { if (mounted) setLoading(false); });

    return () => { mounted = false; };
  }, [activeTab, range, state, city, tag]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)', borderRadius: '16px', padding: '2rem', color: 'white', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>📊 Admin Reports</h1>
        <p style={{ opacity: 0.9 }}>State, city, provider and service-wise insights for sector improvement</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {TABS.map((t) => (
          <button key={t.key} onClick={() => navigate(t.path)}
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

      {/* Active filter summary (driven by top bar) */}
      <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '1.5rem' }}>
        Range: <strong>{range}</strong> · Tag: <strong>{tag}</strong> · State: <strong>{state}</strong> · City: <strong>{city}</strong>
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
        <Table headers={['Service Tag', 'Bookings', 'Revenue', 'Avg Value', 'Cancelled']}
          rows={(data.rows || []).map((r) => [
            <b style={{ textTransform: 'capitalize' }}>{r.tag}</b>, fmtNum(r.bookings), fmtCur(r.revenue), fmtCur(r.avgValue),
            <span style={{ color: r.cancelled > 0 ? '#dc2626' : '#6b7280' }}>{fmtNum(r.cancelled)}</span>,
          ])} empty="No data for this range" />
      )}

      {!loading && !error && data && activeTab === 'by-state' && (
        <div>
          <Table headers={['State', 'Bookings', 'Revenue']}
            rows={(data.rows || []).map((r) => [
              <b style={{ textTransform: 'capitalize' }}>{r.state}</b>, fmtNum(r.bookings), fmtCur(r.revenue),
            ])} empty="No data for this range" />
          {data.note && <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.75rem' }}>ℹ️ {data.note}</p>}
        </div>
      )}

      {!loading && !error && data && activeTab === 'by-city' && (
        <Table headers={['City', 'Bookings', 'Revenue']}
          rows={(data.rows || []).map((r) => [
            <b style={{ textTransform: 'capitalize' }}>{r.city}</b>, fmtNum(r.bookings), fmtCur(r.revenue),
          ])} empty="No data for this range" />
      )}

      {!loading && !error && data && activeTab === 'by-provider' && (
        <Table headers={['Provider', 'Type', 'Bookings', 'Revenue', 'Avg Value']}
          rows={(data.rows || []).map((r) => [
            <b>{r.name}</b>, <span style={{ textTransform: 'capitalize' }}>{r.type}</span>,
            fmtNum(r.bookings), fmtCur(r.revenue), fmtCur(r.avgValue),
          ])} empty="No provider data for this range (bookings must carry providerId)" />
      )}
    </div>
  );
};

function Table({ headers, rows, empty }) {
  return (
    <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr>{headers.map((h, i) => <th key={i} style={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0
            ? <tr><td colSpan={headers.length} style={{ ...td, textAlign: 'center', color: '#9ca3af' }}>{empty}</td></tr>
            : rows.map((cells, i) => (
                <tr key={i}>{cells.map((c, j) => <td key={j} style={td}>{c}</td>)}</tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminReports;