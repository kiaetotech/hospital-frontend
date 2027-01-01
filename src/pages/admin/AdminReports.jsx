import React, { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';

const TABS = [
  { key: 'overview',    label: 'Overview',    path: '/admin/reports' },
  { key: 'by-tag',      label: 'Tag-wise',    path: '/admin/reports/tag-wise' },
  { key: 'by-state',    label: 'State-wise',  path: '/admin/reports/state-wise' },
  { key: 'by-city',     label: 'City-wise',   path: '/admin/reports/city-wise' },
  { key: 'by-provider', label: 'Provider-wise', path: '/admin/reports/provider-wise' },
];

const RANGES = [
  { key: '7d',  label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: '90d', label: 'Last 90 days' },
  { key: 'all', label: 'All time' },
];

const TAG_LABELS = {
  ambulance: 'Ambulance', hospital: 'Hospitals', insurance: 'Insurance',
  ayurveda: 'Ayurveda', homeopathy: 'Homeopathy', diagnostics: 'Diagnostics',
  online_doctor: 'Online Doctor', caregiver: 'Caregivers', mental_health: 'Mental Health',
  dietcare: 'DietCare', corporate: 'Corporate Health', loan: 'Health EMI / Loan', other: 'Other',
};

const fmtNum = (n) => new Intl.NumberFormat('en-IN').format(Math.round(Number(n) || 0));
const fmtCur = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n) || 0);

const card = { background: 'white', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #2563eb' };
const th = { padding: '10px', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', borderBottom: '2px solid #e5e7eb' };
const td = { padding: '10px', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' };
const ctrl = { padding: '7px 10px', borderRadius: 8, border: '1px solid #dce2ed', fontSize: 13, color: '#25304a', background: '#fff', minWidth: 130 };

const AdminReports = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const path = location.pathname;
  const activeTab = TABS.find((t) => path === t.path || path.startsWith(t.path + '/'))?.key || 'overview';

  // filters from URL
  const range     = searchParams.get('range') || '30d';
  const tag       = searchParams.get('tag') || 'all';
  const state     = searchParams.get('state') || '';
  const city      = searchParams.get('city') || '';
  const providerId = searchParams.get('providerId') || '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [options, setOptions] = useState({ tags: [], states: [], cities: [], providers: [] });
  const [providerQuery, setProviderQuery] = useState('');

  // load filter options once
  useEffect(() => {
    api.get('/admin/reports/filters')
      .then((res) => setOptions(res.data?.data || { tags: [], states: [], cities: [], providers: [] }))
      .catch(() => {});
  }, []);

  // sync the provider search box with the URL when providerId is set from elsewhere
  useEffect(() => {
    if (providerId) {
      const p = options.providers.find((x) => x._id === providerId);
      if (p) setProviderQuery(p.name);
    }
  }, [providerId, options.providers]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'All States' || value === 'All Cities') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    const next = new URLSearchParams();
    next.set('range', '30d');
    setSearchParams(next, { replace: true });
    setProviderQuery('');
  };

  // fetch current tab data when tab or any filter changes
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    setData(null);

    const qs = new URLSearchParams();
    qs.set('range', range);
    if (tag !== 'all') qs.set('tag', tag);
    if (state) qs.set('state', state);
    if (city) qs.set('city', city);
    if (providerId) qs.set('providerId', providerId);

    const endpoint = activeTab === 'by-provider'
      ? `/admin/reports/by-provider?${qs.toString()}&limit=50`
      : `/admin/reports/${activeTab}?${qs.toString()}`;

    api.get(endpoint)
      .then((res) => { if (mounted) setData(res.data?.data || null); })
      .catch((e) => { if (mounted) setError(e.response?.data?.message || e.message || 'Failed to load'); })
      .finally(() => { if (mounted) setLoading(false); });

    return () => { mounted = false; };
  }, [activeTab, range, tag, state, city, providerId]);

  // which filters show on which tab
  const show = {
    range:  true,
    tag:    activeTab !== 'by-tag',     // Tag-wise tab already groups by tag
    state:  activeTab !== 'by-state',   // State-wise tab already groups by state
    city:   activeTab !== 'by-city',    // City-wise tab already groups by city
    providerSearch: activeTab === 'by-provider' || activeTab === 'overview',
  };

  const providerMatches = useMemo(() => {
    if (!providerQuery.trim()) return [];
    const q = providerQuery.toLowerCase();
    return options.providers.filter((p) => (p.name || '').toLowerCase().includes(q)).slice(0, 8);
  }, [providerQuery, options.providers]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)', borderRadius: '16px', padding: '2rem', color: 'white', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>📊 Admin Reports</h1>
        <p style={{ opacity: 0.9 }}>State, city, provider and service-wise insights for sector improvement</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {TABS.map((t) => (
          <button key={t.key} onClick={() => navigate(t.path)}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '8px', cursor: 'pointer',
              fontWeight: activeTab === t.key ? 'bold' : 'normal',
              backgroundColor: activeTab === t.key ? '#2563eb' : 'transparent',
              color: activeTab === t.key ? 'white' : '#1e293b',
              border: activeTab === t.key ? 'none' : '1px solid #e5e7eb',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Per-tab filter row */}
      <div style={{ background: '#fff', border: '1px solid #e5e9f2', borderRadius: 12, padding: '12px 14px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: '1.5rem' }}>
        {show.range && (
          <>
            <span style={{ fontSize: 12, color: '#687386', fontWeight: 600 }}>RANGE</span>
            {RANGES.map((r) => (
              <button key={r.key} onClick={() => setParam('range', r.key === '30d' ? null : r.key)}
                style={{
                  padding: '6px 12px', borderRadius: 999, cursor: 'pointer', fontSize: 12.5,
                  backgroundColor: range === r.key ? '#10b981' : '#f3f4f6',
                  color: range === r.key ? 'white' : '#374151',
                  border: 'none',
                }}>
                {r.label}
              </button>
            ))}
            <span style={{ width: 1, height: 22, background: '#e5e9f2', margin: '0 4px' }} />
          </>
        )}

        {show.tag && (
          <select value={tag} onChange={(e) => setParam('tag', e.target.value)} style={ctrl}>
            <option value="all">All Tags</option>
            {options.tags.map((t) => <option key={t} value={t}>{TAG_LABELS[t] || t}</option>)}
          </select>
        )}

        {show.state && (
          <select value={state} onChange={(e) => setParam('state', e.target.value)} style={ctrl}>
            <option value="">All States</option>
            {options.states.map((s) => <option key={s} value={s}>{s.replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
          </select>
        )}

        {show.city && (
          <select value={city} onChange={(e) => setParam('city', e.target.value)} style={ctrl}>
            <option value="">All Cities</option>
            {options.cities.map((c) => <option key={c} value={c}>{c.replace(/\b\w/g, (x) => x.toUpperCase())}</option>)}
          </select>
        )}

        {show.providerSearch && (
          <div style={{ position: 'relative', minWidth: 200 }}>
            <input
              type="text"
              placeholder="Search provider…"
              value={providerQuery}
              onChange={(e) => setProviderQuery(e.target.value)}
              style={{ ...ctrl, width: '100%' }}
            />
            {providerId && (
              <span style={{ position: 'absolute', right: 8, top: 8, fontSize: 11, color: '#2563eb' }}>●</span>
            )}
            {providerMatches.length > 0 && (
              <div style={{ position: 'absolute', top: '110%', left: 0, right: 0, background: '#fff', border: '1px solid #e5e9f2', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,.08)', zIndex: 10, maxHeight: 200, overflow: 'auto' }}>
                {providerMatches.map((p) => (
                  <div key={p._id} onClick={() => { setParam('providerId', p._id); setProviderQuery(p.name); }}
                    style={{ padding: '8px 10px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; }}>
                    {p.name} <span style={{ color: '#9ca3af', fontSize: 11 }}>· {p.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <button onClick={resetFilters}
          style={{ marginLeft: 'auto', padding: '8px 12px', border: '1px solid #dce2ed', background: '#fff', borderRadius: 8, fontSize: 12, cursor: 'pointer', fontWeight: 600, color: '#475569' }}>
          Reset
        </button>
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
            <b style={{ textTransform: 'capitalize' }}>{TAG_LABELS[r.tag] || r.tag}</b>, fmtNum(r.bookings), fmtCur(r.revenue), fmtCur(r.avgValue),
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