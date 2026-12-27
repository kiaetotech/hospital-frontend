import React, { useEffect, useMemo, useState } from 'react';
import api from '../../../services/api';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import DietCareCorporate from '../DietCareCorporate';

export const CorporateDashboard = DietCareCorporate;

// ===== FoodScanner =====
export function FoodScanner() {
  const [file, setFile] = useState(null);
  const [mealType, setMealType] = useState('lunch');
  const [scan, setScan] = useState(null);
  const [matches, setMatches] = useState({});
  const [catalogueMatches, setCatalogueMatches] = useState({});
  const [quantities, setQuantities] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const candidates = useMemo(() => scan?.candidates || [], [scan]);

  async function analyze(event) {
    event.preventDefault();
    if (!file) return;
    setBusy(true); setError(''); setNotice(''); setScan(null); setMatches({});
    try {
      const body = new FormData(); body.append('photo', file);
      const response = await api.post('/dietcare/v2/ai/food-scan', body, { headers: { 'Content-Type': 'multipart/form-data' } });
      setScan(response.data.data || {});
      setCatalogueMatches({});
      const initial = {};
      (response.data.data?.candidates || []).forEach((item, index) => { initial[index] = item.name; });
      setMatches(initial);
    } catch (err) { setError(err.response?.data?.message || 'Food scan is unavailable.'); }
    finally { setBusy(false); }
  }

  async function findMatch(index, query) {
    setMatches(current => ({ ...current, [index]: query, [`${index}_id`]: '' }));
    if (!query.trim()) { setCatalogueMatches(current => ({ ...current, [index]: [] })); return; }
    try {
      const response = await api.get('/dietcare/foods', { params: { q: query } });
      const options = response.data.data || [];
      setCatalogueMatches(current => ({ ...current, [index]: options }));
      const exact = options.find(food => food.name.toLowerCase() === query.toLowerCase());
      if (exact) setMatches(current => ({ ...current, [`${index}_id`]: exact._id }));
    } catch (_) { setCatalogueMatches(current => ({ ...current, [index]: [] })); }
  }

  async function confirmAndSave() {
    const items = candidates.map((candidate, index) => ({
      foodId: matches[`${index}_id`] || undefined,
      name: candidate.name,
      quantity: Number(quantities[index] || 1),
      unit: 'catalogue serving'
    }));
    if (!items.some(item => item.foodId)) {
      setError('Match at least one detected food to a verified catalogue item before saving verified nutrition.');
      return;
    }
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await api.post('/dietcare/v2/food-logs', { mealType, source: 'photo_estimate', userConfirmed: true, items });
      setNotice(response.data.notice || 'Confirmed meal saved. Only catalogue-matched foods contribute to verified nutrition totals.');
      setScan(null); setFile(null); setMatches({});
    } catch (err) { setError(err.response?.data?.message || 'Unable to save the confirmed meal.'); }
    finally { setBusy(false); }
  }

  return <main className="dietcare-v2-page">
    <header><h1>AI food scanner</h1><p>Identify foods, match them to the verified DietCare catalogue, correct portions and confirm the meal.</p></header>
    <form onSubmit={analyze}>
      <label>Meal photo <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setFile(event.target.files?.[0] || null)} /></label>
      <label>Meal type <select value={mealType} onChange={event => setMealType(event.target.value)}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option><option value="other">Other</option></select></label>
      <button type="submit" disabled={!file || busy}>{busy ? 'Analyzing…' : 'Analyze photo'}</button>
    </form>
    {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
    {scan && <section><h2>Review detected foods</h2><p>AI identification and portions are estimates. Select a verified catalogue match for each food and adjust the quantity before saving.</p>
      {candidates.map((candidate, index) => <article key={`${candidate.name}-${index}`}>
        <h3>{candidate.name}</h3><p>AI portion estimate: {candidate.portionEstimate || 'Not supplied'} · Confidence: {candidate.confidence == null ? 'Not supplied' : `${Math.round(candidate.confidence * 100)}%`}</p>
        <label>Search verified catalogue <input value={matches[index] || ''} onChange={event => findMatch(index, event.target.value)} placeholder="Type food name" /></label>
        <label>Verified food match <select value={matches[`${index}_id`] || ''} onChange={event => { const selected = (catalogueMatches[index] || []).find(food => food._id === event.target.value); setMatches(current => ({ ...current, [`${index}_id`]: event.target.value, [index]: selected?.name || current[index] })); }}><option value="">Not matched</option>{(catalogueMatches[index] || []).map(food => <option key={food._id} value={food._id}>{food.name} · {food.servingSize}</option>)}</select></label>
        <label>Quantity in catalogue servings <input type="number" min="0.1" max="100" step="0.1" value={quantities[index] || 1} onChange={event => setQuantities(current => ({ ...current, [index]: event.target.value }))} /></label>
        <small>{matches[`${index}_id`] ? 'Verified catalogue match selected.' : 'Not matched: this item will remain an unverified note.'}</small>
      </article>)}
      <button type="button" disabled={busy || !candidates.length} onClick={confirmAndSave}>Confirm and save meal</button>
    </section>}
    <small>Do not use photo estimates to make medical decisions. Nutrition totals are calculated from verified catalogue records only.</small>
  </main>;
}

// ===== NutritionCoach =====
export function NutritionCoach() {
  const [conversationId, setConversationId] = useState('');
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get('/dietcare/v2/ai/coach/conversations').then(response => {
      const latest = response.data.data?.[0];
      if (mounted && latest) { setConversationId(latest._id); setItems((latest.messages || []).map(row => ({ role: row.role, text: row.content }))); }
    }).catch(() => { if (mounted) setError('Previous conversations could not be loaded.'); });
    return () => { mounted = false; };
  }, []);

  async function send(event) {
    event.preventDefault();
    const question = message.trim(); if (!question || busy) return;
    setBusy(true); setError(''); setNotice(''); setItems(current => [...current, { role: 'user', text: question }]); setMessage('');
    try {
      const response = await api.post('/dietcare/v2/ai/coach', { message: question, conversationId: conversationId || undefined });
      setConversationId(response.data.conversationId || conversationId);
      setItems(current => [...current, { role: 'assistant', text: typeof response.data.data === 'string' ? response.data.data : response.data.data?.answer || JSON.stringify(response.data.data) }]);
      setNotice(response.data.disclaimer || 'General nutrition education only.');
    } catch (err) { setError(err.response?.data?.message || 'Nutrition coach provider is unavailable.'); }
    finally { setBusy(false); }
  }

  async function clearConversation() {
    if (!conversationId) { setItems([]); return; }
    try { await api.delete(`/dietcare/v2/ai/coach/conversations/${conversationId}`); setConversationId(''); setItems([]); setNotice('Conversation archived.'); }
    catch (err) { setError(err.response?.data?.message || 'Unable to archive conversation.'); }
  }

  return <main className="dietcare-v2-page">
    <header><h1>AI nutrition coach</h1><p>General nutrition education and healthy habit support. It does not diagnose or prescribe.</p></header>
    <section aria-live="polite">{items.length ? items.map((item, index) => <article key={`${item.role}-${index}`}><strong>{item.role === 'user' ? 'You' : 'DietCare Coach'}</strong><p>{item.text}</p></article>) : <p>Ask a question about balanced meals, food choices or healthy routines.</p>}</section>
    <form onSubmit={send}><label>Your question <textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={2000} rows={4} placeholder="Ask a general nutrition question…" /></label><button disabled={busy || !message.trim()}>{busy ? 'Thinking…' : 'Send question'}</button></form>
    <button type="button" disabled={busy || !items.length} onClick={clearConversation}>Clear conversation</button>
    {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
    <small>For diagnosed conditions, pregnancy, kidney disease, medication questions, eating disorders or urgent symptoms, seek qualified professional care.</small>
  </main>;
}

// ===== VoiceMealLogger =====
export function VoiceMealLogger(){
 const [text,setText]=useState(''),[status,setStatus]=useState('');
 const Speech=typeof window!=='undefined'&&(window.SpeechRecognition||window.webkitSpeechRecognition);
 function listen(){if(!Speech){setStatus('Voice recognition is not supported by this browser.');return;}const rec=new Speech();rec.lang='en-IN';rec.interimResults=false;rec.onresult=e=>setText(e.results[0][0].transcript);rec.onerror=()=>setStatus('Microphone recognition failed.');rec.onend=()=>setStatus('Review the recognized text before saving.');rec.start();setStatus('Listening…');}
 async function save(){const name=text.trim();if(!name)return;try{await api.post('/dietcare/v2/food-logs',{mealType:'other',source:'voice',items:[{name,quantity:1,unit:'reported portion'}],userConfirmed:false});setStatus('Meal note saved. Add verified nutrition values to calculate nutrients.');setText('');}catch(e){setStatus(e.response?.data?.message||'Could not save meal note.');}}
 return <main className="dietcare-v2-page"><h1>Voice Meal Logging</h1><p>Speech is converted to a meal note; nutrition values are not guessed automatically.</p><button type="button" onClick={listen}>Start voice input</button><textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Recognized meal text or type it here"/><button type="button" onClick={save} disabled={!text.trim()}>Save meal note</button><p role="status">{status}</p></main>;
}

// ===== GroceryManager =====
export function GroceryManager() {
  const [lists, setLists] = useState([]);
  const [title, setTitle] = useState('Weekly groceries');
  const [item, setItem] = useState('');
  const [active, setActive] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() { try { const response = await api.get('/dietcare/v2/grocery'); setLists(response.data.data || []); if (!active && response.data.data?.length) setActive(response.data.data[0]); } catch (err) { setError(err.response?.data?.message || 'Unable to load grocery lists.'); } }
  useEffect(() => { load(); }, []);
  async function create() { setBusy(true); setError(''); try { const response = await api.post('/dietcare/v2/grocery', { title, items: [] }); setActive(response.data.data); await load(); } catch (err) { setError(err.response?.data?.message || 'Unable to create list.'); } finally { setBusy(false); } }
  async function updateItems(items) { if (!active) return; setBusy(true); setError(''); try { const response = await api.put(`/dietcare/v2/grocery/${active._id}`, { items }); setActive(response.data.data); setLists(current => current.map(row => row._id === active._id ? response.data.data : row)); } catch (err) { setError(err.response?.data?.message || 'Unable to save grocery list.'); } finally { setBusy(false); } }
  async function add() { if (!item.trim() || !active) return; await updateItems([...(active.items || []), { name: item.trim(), quantity: '', category: 'Other' }]); setItem(''); }
  async function toggle(index) { const items = active.items.map((row, i) => i === index ? { ...row, checked: !row.checked } : row); await updateItems(items); }
  async function importLatestPlan() {
    setBusy(true); setError(''); setNotice('');
    try {
      const latest = await api.get('/dietcare/plans/latest');
      if (!latest.data.data?._id || latest.data.data.locked) throw new Error('No active, approved meal plan is available.');
      const grocery = await api.get(`/dietcare/plans/${latest.data.data._id}/grocery-list`);
      const items = (grocery.data.data?.items || []).map(row => ({ name: row.name, quantity: row.quantity || '', category: row.category || 'Meal plan', checked: false, sourceMeal: row.sourceMeal || '' }));
      if (!items.length) throw new Error('The approved plan did not contain grocery items.');
      const saved = await api.post('/dietcare/v2/grocery', { title: `Meal plan groceries · ${new Date().toLocaleDateString()}`, planId: latest.data.data._id, items });
      setActive(saved.data.data); setNotice(`${items.length} items imported from your approved meal plan.`); await load();
    } catch (err) { setError(err.response?.data?.message || err.message || 'Unable to import meal-plan groceries.'); }
    finally { setBusy(false); }
  }
  async function removeList() { if (!active) return; try { await api.delete(`/dietcare/v2/grocery/${active._id}`); setActive(null); await load(); } catch (err) { setError(err.response?.data?.message || 'Unable to delete grocery list.'); } }
  return <main className="dietcare-v2-page">
    <header><h1>Smart grocery manager</h1><p>Create reusable shopping lists or import ingredients from your latest approved DietCare plan.</p></header>
    {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
    <section><label>New list title <input value={title} onChange={event => setTitle(event.target.value)} maxLength={120}/></label><button type="button" disabled={busy || !title.trim()} onClick={create}>Create list</button><button type="button" disabled={busy} onClick={importLatestPlan}>Import approved meal-plan groceries</button></section>
    <section><h2>Your lists</h2>{lists.map(row => <button type="button" key={row._id} onClick={() => setActive(row)}>{row.title} · {(row.items || []).filter(x => x.checked).length}/{(row.items || []).length} checked</button>)}</section>
    {active && <section><h2>{active.title}</h2><label>Add item <input value={item} onChange={event => setItem(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); add(); } }} placeholder="Tomato, dal, milk…"/></label><button type="button" disabled={busy || !item.trim()} onClick={add}>Add item</button><ul>{(active.items || []).map((row, index) => <li key={`${row.name}-${index}`}><label><input type="checkbox" checked={!!row.checked} onChange={() => toggle(index)}/>{row.name} {row.quantity && `· ${row.quantity}`}</label></li>)}</ul><button type="button" onClick={removeList}>Delete list</button></section>}
  </main>;
}

// ===== ProgressInsights =====
export function ProgressInsights() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [metricType, setMetricType] = useState('weight_kg');
  const [value, setValue] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() { try { const response = await api.get('/dietcare/v2/progress/summary'); setData(response.data.data); } catch (err) { setError(err.response?.data?.message || 'Progress summary is unavailable.'); } }
  useEffect(() => { load(); }, []);
  async function saveMetric(event) {
    event.preventDefault(); const units = { weight_kg: 'kg', steps: 'steps', sleep_minutes: 'minutes', glucose_mg_dl: 'mg/dL', heart_rate_bpm: 'bpm', activity_minutes: 'minutes' };
    setBusy(true); setError(''); setNotice('');
    try { await api.post('/dietcare/v2/progress/metrics', { metricType, value: Number(value), unit: units[metricType], provider: 'manual' }); setValue(''); setNotice('Manual metric saved.'); await load(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to save metric.'); }
    finally { setBusy(false); }
  }
  const verifiedDays = (data?.days || []).map(day => ({ date: day.date, calories: Math.round(day.verified?.calories || 0) }));
  return <main className="dietcare-v2-page">
    <header><h1>Progress insights</h1><p>Track logged meals and manually recorded measurements over time.</p></header>
    {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
    {data && <><section><h2>Verified food diary totals</h2><p>Meals recorded: {data.loggedMeals}</p><dl>{Object.entries(data.verifiedNutritionTotals || data.totals || {}).map(([key, amount]) => <React.Fragment key={key}><dt>{key}</dt><dd>{Math.round(amount * 10) / 10}</dd></React.Fragment>)}</dl><h2>Estimated values (not clinically verified)</h2><dl>{Object.entries(data.estimatedNutritionTotals || data.estimatedTotals || {}).map(([key, amount]) => <React.Fragment key={key}><dt>{key}</dt><dd>{Math.round(amount * 10) / 10}</dd></React.Fragment>)}</dl></section>
      <section><h2>Daily verified calories</h2>{verifiedDays.length ? <div style={{ width: '100%', height: 260 }}><ResponsiveContainer><LineChart data={verifiedDays}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date"/><YAxis/><Tooltip/><Line type="monotone" dataKey="calories" name="Verified calories"/></LineChart></ResponsiveContainer></div> : <p>No verified food totals have been recorded yet.</p>}</section>
      <section><h2>Recorded measurements</h2><p>{(data.metrics || []).length} manually entered measurements in this period.</p><ul>{(data.metrics || []).slice(-20).reverse().map(row => <li key={row._id}>{row.metricType}: {row.value} {row.unit} · {new Date(row.measuredAt).toLocaleString()}</li>)}</ul></section>
    </>}
    <section><h2>Add a manual measurement</h2><form onSubmit={saveMetric}><label>Measurement <select value={metricType} onChange={event => setMetricType(event.target.value)}><option value="weight_kg">Weight (kg)</option><option value="steps">Steps</option><option value="sleep_minutes">Sleep (minutes)</option><option value="glucose_mg_dl">Glucose (mg/dL)</option><option value="heart_rate_bpm">Heart rate (bpm)</option><option value="activity_minutes">Activity (minutes)</option></select></label><label>Value <input type="number" min="0" step="any" value={value} onChange={event => setValue(event.target.value)} required/></label><button disabled={busy || value === ''}>{busy ? 'Saving…' : 'Save measurement'}</button></form></section>
    <small>Progress summaries are not a diagnosis or measure of treatment effectiveness. Manually entered values are not device-verified.</small>
  </main>;
}

// ===== FamilyProfiles =====
export function FamilyProfiles() {
  const [rows, setRows] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [relationship, setRelationship] = useState('spouse');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [dietaryPreference, setDietaryPreference] = useState('no_preference');
  const [allergies, setAllergies] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() { try { const response = await api.get('/dietcare/v2/family'); setRows(response.data.data || []); } catch (err) { setError(err.response?.data?.message || 'Unable to load family profiles.'); } }
  useEffect(() => { load(); }, []);
  async function add(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await api.post('/dietcare/v2/family', { displayName, relationship, dateOfBirth, dietaryPreference, allergies: allergies.split(',').map(x => x.trim()).filter(Boolean), consent });
      setDisplayName(''); setDateOfBirth(''); setAllergies(''); setConsent(false); setNotice('Adult family profile created.'); await load();
    } catch (err) { setError(err.response?.data?.message || 'Unable to create profile.'); }
    finally { setBusy(false); }
  }
  async function deactivate(id) { try { await api.delete(`/dietcare/v2/family/${id}`); await load(); } catch (err) { setError(err.response?.data?.message || 'Unable to deactivate profile.'); } }
  return <main className="dietcare-v2-page">
    <header><h1>Family nutrition profiles</h1><p>Manage adult family profiles with appropriate permission. Minor profiles are disabled until guardian-authority and child-consent workflows are legally reviewed.</p></header>
    {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
    <form onSubmit={add}>
      <label>Display name <input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={80} required/></label>
      <label>Relationship <select value={relationship} onChange={event => setRelationship(event.target.value)}><option value="spouse">Spouse</option><option value="parent">Parent</option><option value="other">Other adult</option></select></label>
      <label>Date of birth <input type="date" value={dateOfBirth} onChange={event => setDateOfBirth(event.target.value)} required/></label>
      <label>Dietary preference <select value={dietaryPreference} onChange={event => setDietaryPreference(event.target.value)}><option value="no_preference">No preference</option><option value="vegetarian">Vegetarian</option><option value="eggetarian">Eggetarian</option><option value="non_vegetarian">Non-vegetarian</option><option value="vegan">Vegan</option></select></label>
      <label>Allergies (comma separated) <input value={allergies} onChange={event => setAllergies(event.target.value)} placeholder="Peanut, milk…"/></label>
      <label><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)}/> I confirm that I have the person's permission and authority to create this profile.</label>
      <button disabled={busy || !displayName.trim() || !dateOfBirth || !consent}>{busy ? 'Saving…' : 'Add adult profile'}</button>
    </form>
    <section><h2>Active profiles</h2>{rows.length ? rows.map(row => <article key={row._id}><strong>{row.displayName}</strong><p>{row.relationship} · {row.dietaryPreference}</p><p>Allergies: {(row.allergies || []).join(', ') || 'None recorded'}</p><button type="button" onClick={() => deactivate(row._id)}>Deactivate profile</button></article>) : <p>No family profiles added.</p>}</section>
  </main>;
}

// ===== CorporateEmployeeEnrollment =====
export function CorporateEmployeeEnrollment() {
  const [enrollmentCode, setEnrollmentCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function join(event) {
    event.preventDefault(); setBusy(true); setError(''); setResult(null);
    try { const response = await api.post('/dietcare/v2/corporate-enrollment/join', { enrollmentCode: enrollmentCode.trim().toUpperCase() }); setResult(response.data.data); }
    catch (err) { setError(err.response?.data?.message || 'Unable to enrol in this programme.'); }
    finally { setBusy(false); }
  }
  return <main className="dietcare-v2-page"><h1>Join your company DietCare programme</h1><p>Enter the enrolment code provided by your employer. Your personal health information remains private.</p><form onSubmit={join}><label>Company enrolment code <input value={enrollmentCode} onChange={event => setEnrollmentCode(event.target.value.replace(/[^a-f0-9]/gi, '').slice(0, 12))} minLength={12} maxLength={12} required/></label><button disabled={busy || enrollmentCode.length !== 12}>{busy ? 'Joining…' : 'Join programme'}</button></form>{error && <p role="alert">{error}</p>}{result && <section><h2>Enrolment confirmed</h2><p>{result.organizationName} – {result.programName}</p><p>Status: {result.status}</p></section>}<small>Your employer receives aggregate enrolment counts only, not your individual food diary, glucose values, weight or consultation details.</small></main>;
}


// ===== ClinicalNutritionHub (V3) =====
// Combined adult assessment, multi-condition routing and manual lab tracker.
export function ClinicalNutritionHub() {
  const [catalog,setCatalog]=useState([]),[assessment,setAssessment]=useState(null),[labs,setLabs]=useState([]);
  const [selected,setSelected]=useState([]),[query,setQuery]=useState(''),[category,setCategory]=useState('');
  const [form,setForm]=useState({age:'',sex:'prefer_not_to_say',lifeStage:'adult',goal:'general_wellness',heightCm:'',weightKg:'',dietaryPattern:'no_preference',region:'Maharashtra',budgetPerDayInr:250,allergies:'',intolerances:'',medications:'',clinicianDiagnosesConfirmed:false,consent:false});
  const [lab,setLab]=useState({testCode:'hba1c',value:'',unit:'%',observedAt:new Date().toISOString().slice(0,10),labName:'',consent:false});
  const [routing,setRouting]=useState(null),[reviewQueue,setReviewQueue]=useState(null),[reviewNotes,setReviewNotes]=useState({}),[reviewers,setReviewers]=useState([]),[reviewerSelections,setReviewerSelections]=useState({}),[consents,setConsents]=useState({}),[myPrivacyRequests,setMyPrivacyRequests]=useState([]),[privacyRequests,setPrivacyRequests]=useState([]),[privacyCompletionRef,setPrivacyCompletionRef]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
  async function load(){try{const [c,a,l,co,pr]=await Promise.all([api.get('/dietcare/v3/conditions'),api.get('/dietcare/v3/assessment'),api.get('/dietcare/v3/labs'),api.get('/dietcare/v3/consent'),api.get('/dietcare/privacy/requests/mine')]);setCatalog(c.data.data||[]);setAssessment(a.data.data||null);setLabs(l.data.data||[]);setConsents(co.data.data||{});setMyPrivacyRequests(pr.data.data||[]);if(a.data.data)setSelected(a.data.data.conditions||[]);try{const q=await api.get('/dietcare/v3/review/queue');setReviewQueue(q.data.data||null);if(q.data.data?.isAdmin){const [rr,prv]=await Promise.all([api.get('/dietcare/admin/reviewers'),api.get('/dietcare/admin/privacy/requests')]);setReviewers((rr.data.data||[]).filter(x=>x.active&&x.verified));setPrivacyRequests(prv.data.data||[]);}}catch(_){setReviewQueue(null);}}catch(e){setError(e.response?.data?.message||'Clinical workspace could not be loaded.');}}
  useEffect(()=>{load();},[]);
  const filtered=catalog.filter(x=>(!category||x.category===category)&&(!query||`${x.name} ${x.code}`.toLowerCase().includes(query.toLowerCase())));
  const units={hba1c:['%'],fasting_glucose:['mg/dL','mmol/L'],post_meal_glucose:['mg/dL','mmol/L'],random_glucose:['mg/dL','mmol/L'],creatinine:['mg/dL','µmol/L'],egfr:['mL/min/1.73m2'],uacr:['mg/g','mg/mmol'],total_cholesterol:['mg/dL','mmol/L'],ldl:['mg/dL','mmol/L'],hdl:['mg/dL','mmol/L'],triglycerides:['mg/dL','mmol/L'],alt:['U/L'],ast:['U/L'],tsh:['mIU/L','µIU/mL'],ferritin:['ng/mL','µg/L'],haemoglobin:['g/dL','g/L'],vitamin_b12:['pg/mL','pmol/L'],vitamin_d:['ng/mL','nmol/L'],potassium:['mmol/L','mEq/L'],phosphorus:['mg/dL','mmol/L'],albumin:['g/dL','g/L'],calcium:['mg/dL','mmol/L'],sodium:['mmol/L','mEq/L']};
  async function saveAssessment(e){e.preventDefault();setBusy(true);setError('');setNotice('');try{const r=await api.post('/dietcare/v3/assessment',{...form,age:Number(form.age),heightCm:form.heightCm?Number(form.heightCm):undefined,weightKg:form.weightKg?Number(form.weightKg):undefined,budgetPerDayInr:Number(form.budgetPerDayInr),conditions:selected,allergies:form.allergies.split(',').map(x=>x.trim()).filter(Boolean),intolerances:form.intolerances.split(',').map(x=>x.trim()).filter(Boolean),medications:form.medications.split(',').map(x=>x.trim()).filter(Boolean)});setAssessment(r.data.data);setRouting(r.data.clinicalRouting);setNotice(r.data.notice);}catch(e){setError(e.response?.data?.message||'Assessment could not be saved.');}finally{setBusy(false);}}
  async function saveLab(e){e.preventDefault();setBusy(true);setError('');setNotice('');try{const r=await api.post('/dietcare/v3/labs',{...lab,value:Number(lab.value),observedAt:new Date(`${lab.observedAt}T12:00:00`).toISOString(),consent:lab.consent});setNotice(r.data.notice);setLab(v=>({...v,value:'',consent:false}));await load();}catch(e){setError(e.response?.data?.message||'Lab observation could not be saved.');}finally{setBusy(false);}}
  async function changeConsent(purpose,action){setBusy(true);setError('');try{const r=await api.post('/dietcare/v3/consent',{purpose,action});setNotice(r.data.notice);await load();}catch(e){setError(e.response?.data?.message||'Consent could not be updated.');}finally{setBusy(false);}}
  async function exportDietCareData(){setBusy(true);setError('');try{const r=await api.get('/dietcare/privacy/export');const blob=new Blob([JSON.stringify(r.data,null,2)],{type:'application/json'});const url=window.URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`dietcare-data-export-${new Date().toISOString().slice(0,10)}.json`;a.click();window.URL.revokeObjectURL(url);setNotice('Your DietCare data export was prepared.');}catch(e){setError(e.response?.data?.message||'Data export failed.');}finally{setBusy(false);}}
  async function requestDeletion(){setBusy(true);setError('');try{const r=await api.post('/dietcare/privacy/deletion-request',{});setNotice(r.data.notice);await load();}catch(e){setError(e.response?.data?.message||'Deletion request failed.');}finally{setBusy(false);}}
  async function updatePrivacyRequest(id,status){setBusy(true);setError('');try{await api.put(`/dietcare/admin/privacy/requests/${id}`,{status,completionReference:privacyCompletionRef,adminNote:'Processed through DietCare admin privacy workflow.'});setPrivacyCompletionRef('');await load();}catch(e){setError(e.response?.data?.message||'Privacy request update failed.');}finally{setBusy(false);}}
  const categories=[...new Set(catalog.map(x=>x.category))].sort();
  return <main className="dietcare-v2-page"><header><h1>DietCare Clinical Nutrition Hub</h1><p>Adult health assessment, multi-condition review routing and lab-history tracking. This is a care-coordination tool, not a diagnostic or treatment service.</p></header>
    {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
    <section><h2>Privacy and consent</h2><p>Clinical health-data consent controls assessment and lab processing. AI consent controls AI coaching and photo food scanning. Withdrawal does not automatically erase existing records.</p><p>Clinical-data consent: <strong>{consents.clinical_health_data?.action||'not recorded'}</strong></p><button type="button" disabled={busy} onClick={()=>changeConsent('clinical_health_data','granted')}>Grant clinical-data consent</button> <button type="button" disabled={busy} onClick={()=>changeConsent('clinical_health_data','withdrawn')}>Withdraw clinical-data consent</button><p>AI processing consent: <strong>{consents.ai_coaching?.action||'not recorded'}</strong></p><button type="button" disabled={busy} onClick={()=>changeConsent('ai_coaching','granted')}>Grant AI processing consent</button> <button type="button" disabled={busy} onClick={()=>changeConsent('ai_coaching','withdrawn')}>Withdraw AI processing consent</button><p><button type="button" disabled={busy} onClick={exportDietCareData}>Export my DietCare data</button> <button type="button" disabled={busy} onClick={requestDeletion}>Request data deletion review</button></p>{myPrivacyRequests.map(r=><p key={r._id}>Deletion request: {r.status} · {new Date(r.createdAt).toLocaleDateString()}</p>)}</section>
    {reviewQueue?.isAdmin&&<section><h2>Privacy request administration</h2><label>Completion reference <input value={privacyCompletionRef} onChange={e=>setPrivacyCompletionRef(e.target.value)} maxLength="200"/></label>{privacyRequests.map(r=><article key={r._id}><strong>Deletion request</strong><p>{String(r.userId)} · {r.status}</p><button type="button" disabled={busy} onClick={()=>updatePrivacyRequest(r._id,'in_review')}>Mark in review</button> <button type="button" disabled={busy||!privacyCompletionRef.trim()} onClick={()=>updatePrivacyRequest(r._id,'completed')}>Mark completed</button> <button type="button" disabled={busy} onClick={()=>updatePrivacyRequest(r._id,'rejected')}>Reject</button></article>)}</section>}
    <section><h2>Health condition catalogue</h2><label>Search conditions <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search diabetes, kidney, pregnancy, gut…"/></label><label>Category <select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(x=><option key={x} value={x}>{x}</option>)}</select></label><p>{selected.length} conditions selected</p><div className="dcv3-condition-grid">{filtered.map(x=><label key={x.code}><input type="checkbox" checked={selected.includes(x.code)} onChange={e=>setSelected(v=>e.target.checked?[...v,x.code]:v.filter(c=>c!==x.code))}/>{x.name} <small>({x.category})</small></label>)}</div></section>
    <section><h2>Adult nutrition assessment</h2><form onSubmit={saveAssessment}><label>Age <input type="number" min="18" max="120" value={form.age} onChange={e=>setForm(v=>({...v,age:e.target.value}))} required/></label><label>Sex <select value={form.sex} onChange={e=>setForm(v=>({...v,sex:e.target.value}))}><option value="prefer_not_to_say">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select></label><label>Life stage <select value={form.lifeStage} onChange={e=>setForm(v=>({...v,lifeStage:e.target.value}))}>{['adult','pregnancy','postpartum','breastfeeding','perimenopause','menopause','older_adult'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label>Goal <select value={form.goal} onChange={e=>setForm(v=>({...v,goal:e.target.value}))}>{['general_wellness','weight_loss','weight_gain','weight_maintenance','condition_support','fitness','recovery'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label>Height cm <input type="number" min="100" max="250" value={form.heightCm} onChange={e=>setForm(v=>({...v,heightCm:e.target.value}))}/></label><label>Weight kg <input type="number" min="25" max="400" step="0.1" value={form.weightKg} onChange={e=>setForm(v=>({...v,weightKg:e.target.value}))}/></label><label>Diet pattern <select value={form.dietaryPattern} onChange={e=>setForm(v=>({...v,dietaryPattern:e.target.value}))}>{['no_preference','vegetarian','eggetarian','non_vegetarian','vegan'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label>Region <input maxLength="80" value={form.region} onChange={e=>setForm(v=>({...v,region:e.target.value}))}/></label><label>Daily food budget ₹ <input type="number" min="0" max="100000" value={form.budgetPerDayInr} onChange={e=>setForm(v=>({...v,budgetPerDayInr:e.target.value}))}/></label><label>Food allergies (comma separated) <input value={form.allergies} onChange={e=>setForm(v=>({...v,allergies:e.target.value}))}/></label><label>Intolerances (comma separated) <input value={form.intolerances} onChange={e=>setForm(v=>({...v,intolerances:e.target.value}))}/></label><label>Medicines for clinician context only (comma separated) <input value={form.medications} onChange={e=>setForm(v=>({...v,medications:e.target.value}))}/></label><label><input type="checkbox" checked={form.clinicianDiagnosesConfirmed} onChange={e=>setForm(v=>({...v,clinicianDiagnosesConfirmed:e.target.checked}))}/> Conditions were diagnosed by a clinician</label><label><input type="checkbox" checked={form.consent} onChange={e=>setForm(v=>({...v,consent:e.target.checked}))}/> I consent to storing this health information for DietCare service delivery</label><button disabled={busy||!form.consent||!form.age}>{busy?'Saving…':'Save assessment and run safety routing'}</button></form></section>
    {(routing||assessment)&&<section><h2>Clinical routing result</h2><p><strong>{routing?.reviewRequired||assessment?.reviewRequired?'Professional review required':'General wellness workflow'}</strong></p><ul>{(routing?.reviewReasons||assessment?.reviewReasons||[]).map((x,i)=><li key={i}>{x}</li>)}</ul><p>DietCare will not generate autonomous disease-specific prescriptions from this assessment.</p></section>}
    <section><h2>Laboratory history</h2><p>Record values from a report. Entries remain user-entered and pending professional review; reference ranges and interpretation must be confirmed by the lab/clinician.</p><form onSubmit={saveLab}><label>Test <select value={lab.testCode} onChange={e=>setLab(v=>({...v,testCode:e.target.value,unit:units[e.target.value][0]}))}>{Object.keys(units).map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label>Value <input type="number" min="0" step="any" value={lab.value} onChange={e=>setLab(v=>({...v,value:e.target.value}))} required/></label><label>Unit <select value={lab.unit} onChange={e=>setLab(v=>({...v,unit:e.target.value}))}>{units[lab.testCode].map(x=><option key={x}>{x}</option>)}</select></label><label>Test date <input type="date" value={lab.observedAt} onChange={e=>setLab(v=>({...v,observedAt:e.target.value}))} required/></label><label>Laboratory name <input value={lab.labName} onChange={e=>setLab(v=>({...v,labName:e.target.value}))}/></label><label><input type="checkbox" checked={lab.consent} onChange={e=>setLab(v=>({...v,consent:e.target.checked}))}/> I consent to storing this lab result</label><button disabled={busy||!lab.consent||!lab.value}>Save lab observation</button></form><ul>{labs.map(x=><li key={x._id}>{x.testCode.replaceAll('_',' ')}: {x.value} {x.unit} · {new Date(x.observedAt).toLocaleDateString()} · {x.reviewStatus}</li>)}</ul></section>
    {reviewQueue&&<section><h2>Professional review queue</h2><p>Patient records are visible to the assigned reviewer and authorised administrators only. Review decisions are audit-stamped.</p>{reviewQueue.isAdmin&&<><h3>Assign clinical cases</h3>{(reviewQueue.cases||[]).map(c=><article key={c._id}><strong>{c.subjectType==='assessment'||c.subjectType==='assessment_version'?'Clinical assessment':'Lab observation'} · Tier {c.requiredReviewTier}</strong><p>Status: {c.status} · Patient record: {String(c.patientId).slice(-8)}</p><label>Assign verified reviewer <select value={reviewerSelections[c._id]||''} onChange={e=>setReviewerSelections(v=>({...v,[c._id]:e.target.value}))}><option value="">Select reviewer</option>{reviewers.filter(r=>(r.authorizedReviewTiers?.length?r.authorizedReviewTiers:(r.professionalType==='nutritionist'?[2]:['registered_dietitian','doctor','clinical_nutrition_professional'].includes(r.professionalType)?[2,3]:[])).includes(c.requiredReviewTier)).map(r=><option key={r._id} value={r.userId?._id||r.userId}>{r.userId?.name||r.qualification} · {r.professionalType}</option>)}</select></label><button disabled={busy||!reviewerSelections[c._id]} onClick={async()=>{setBusy(true);try{await api.put(`/dietcare/v3/review/cases/${c._id}/assign`,{reviewerUserId:reviewerSelections[c._id]});await load();}catch(e){setError(e.response?.data?.message||'Reviewer assignment failed.');}finally{setBusy(false);}}}>Assign case</button></article>)}</>}{!reviewQueue.isAdmin&&<><h3>Assessments awaiting review</h3>{reviewQueue.assessments.map(row=><article key={row._id}><strong>{row.assessmentVersion?'Assessment version':'Patient record'} · {row.age} years</strong><p>{(row.conditions||[]).join(', ')||'No condition selected'} · {row.lifeStage}</p><label>Reviewer note <input value={reviewNotes[row._id]||''} onChange={e=>setReviewNotes(v=>({...v,[row._id]:e.target.value}))}/></label><button disabled={busy} onClick={async()=>{setBusy(true);try{await api.put(row.assessmentVersion?`/dietcare/v3/review/assessment-versions/${row._id}`:`/dietcare/v3/review/assessments/${row._id}`,{decision:'reviewed',notes:reviewNotes[row._id]||''});await load();}catch(e){setError(e.response?.data?.message||'Review update failed.');}finally{setBusy(false);}}}>Mark reviewed</button><button disabled={busy} onClick={async()=>{setBusy(true);try{await api.put(row.assessmentVersion?`/dietcare/v3/review/assessment-versions/${row._id}`:`/dietcare/v3/review/assessments/${row._id}`,{decision:'needs_follow_up',notes:reviewNotes[row._id]||''});await load();}catch(e){setError(e.response?.data?.message||'Review update failed.');}finally{setBusy(false);}}}>Needs follow-up</button></article>)}<h3>Lab observations awaiting review</h3>{reviewQueue.labs.map(row=><article key={row._id}><strong>{row.testCode}: {row.value} {row.unit}</strong><p>{new Date(row.observedAt).toLocaleDateString()}</p><label>Reviewer note <input value={reviewNotes[row._id]||''} onChange={e=>setReviewNotes(v=>({...v,[row._id]:e.target.value}))}/></label><button disabled={busy} onClick={async()=>{setBusy(true);try{await api.put(`/dietcare/v3/review/labs/${row._id}`,{decision:'reviewed',notes:reviewNotes[row._id]||''});await load();}catch(e){setError(e.response?.data?.message||'Lab review update failed.');}finally{setBusy(false);}}}>Mark reviewed</button><button disabled={busy} onClick={async()=>{setBusy(true);try{await api.put(`/dietcare/v3/review/labs/${row._id}`,{decision:'needs_follow_up',notes:reviewNotes[row._id]||''});await load();}catch(e){setError(e.response?.data?.message||'Lab review update failed.');}finally{setBusy(false);}}}>Needs follow-up</button></article>)}</>}</section>}
    <small>Not for emergencies. No diagnosis, medication advice, automatic lab interpretation, or autonomous medical nutrition therapy is provided. Paediatric profiles, document OCR and device sync require separate governed workflows.</small>
  </main>;
}
