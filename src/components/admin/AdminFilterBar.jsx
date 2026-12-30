// src/components/admin/AdminFilterBar.jsx
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaFilter, FaRedo } from 'react-icons/fa';
import api from '../../services/api';

const DEFAULT_STATES = ['All States'];
const DEFAULT_CITIES = ['All Cities'];
const DEFAULT_TAGS = [{ value: 'all', label: 'All Tags' }];

// Friendly display labels for normalized tags (matches backend reportNormalizeTag values)
const TAG_LABELS = {
  ambulance: 'Ambulance',
  hospital: 'Hospitals',
  insurance: 'Insurance',
  ayurveda: 'Ayurveda',
  homeopathy: 'Homeopathy',
  diagnostics: 'Diagnostics',
  online_doctor: 'Online Doctor',
  caregiver: 'Caregivers',
  mental_health: 'Mental Health',
  dietcare: 'DietCare',
  corporate: 'Corporate Health',
  loan: 'Health EMI / Loan',
  other: 'Other',
};

const PERIODS = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'mtd', label: 'This Month' },
  { value: 'qtd', label: 'This Quarter' },
  { value: 'fy', label: 'Financial Year' },
];

const AdminFilterBar = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [states, setStates] = useState(DEFAULT_STATES);
  const [cities, setCities] = useState(DEFAULT_CITIES);
  const [tags, setTags] = useState(DEFAULT_TAGS);

  const state = searchParams.get('state') || 'All States';
  const city = searchParams.get('city') || 'All Cities';
  const tag = searchParams.get('tag') || 'all';
  const period = searchParams.get('period') || '30d';

  useEffect(() => {
    let mounted = true;
    api.get('/admin/reports/filters')
      .then((res) => {
        if (!mounted) return;
        const d = res.data?.data || {};
        if (Array.isArray(d.states) && d.states.length) {
          // Title-case display while keeping raw value
          setStates(['All States', ...d.states]);
        }
        if (Array.isArray(d.cities) && d.cities.length) {
          setCities(['All Cities', ...d.cities]);
        }
        if (Array.isArray(d.tags) && d.tags.length) {
          setTags([
            { value: 'all', label: 'All Tags' },
            ...d.tags.map((t) => ({ value: t, label: TAG_LABELS[t] || (t.charAt(0).toUpperCase() + t.slice(1)) })),
          ]);
        }
      })
      .catch(() => { /* keep fallbacks */ });
    return () => { mounted = false; };
  }, []);

  const update = (key, value) => {
    const next = new URLSearchParams(searchParams);
    const defaults = { state: 'All States', city: 'All Cities', tag: 'all', period: '30d' };
    if (defaults[key] === value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const reset = () => setSearchParams({}, { replace: true });

  return (
    <div style={{
      backgroundColor: '#fff',
      borderBottom: '1px solid #e5e9f2',
      padding: '12px 22px',
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 10,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 700, color: '#687386',
        display: 'flex', alignItems: 'center', gap: 6, marginRight: 6,
      }}>
        <FaFilter size={10} /> FILTERS
      </div>

      <select value={state} onChange={(e) => update('state', e.target.value)} style={selectStyle}>
        {states.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      <select value={city} onChange={(e) => update('city', e.target.value)} style={selectStyle}>
        {cities.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <select value={tag} onChange={(e) => update('tag', e.target.value)} style={selectStyle}>
        {tags.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
      </select>

      <select value={period} onChange={(e) => update('period', e.target.value)} style={selectStyle}>
        {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
      </select>

      <button
        onClick={reset}
        style={{
          marginLeft: 'auto',
          padding: '8px 12px',
          border: '1px solid #dce2ed',
          background: '#fff',
          borderRadius: 8,
          fontSize: 12,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontWeight: 600,
          color: '#475569',
        }}
        title="Reset filters"
      >
        <FaRedo size={10} /> Reset
      </button>
    </div>
  );
};

const selectStyle = {
  border: '1px solid #dce2ed',
  background: '#fff',
  borderRadius: 9,
  padding: '8px 12px',
  color: '#25304a',
  fontSize: 12.5,
  cursor: 'pointer',
  minWidth: 130,
};

export default AdminFilterBar;