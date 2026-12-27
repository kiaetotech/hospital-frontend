
import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import './dietcare-v2.css';
import { FoodScanner, NutritionCoach, VoiceMealLogger, GroceryManager, ProgressInsights, FamilyProfiles, CorporateEmployeeEnrollment, ClinicalNutritionHub } from './v2/DietCareV2Features';

const tabs = ['Food diary','AI food scanner','AI coach','Voice logging','Barcode & recipes','Grocery','Progress','Reminders & goals','Family','Corporate enrolment','Settlement','Clinical health hub'];

function DietCareSettlementPanel() {
  const [mode, setMode] = useState('loading');
  const [profile, setProfile] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [transferRefs, setTransferRefs] = useState({});
  const [notes, setNotes] = useState({});

  async function load() {
    setBusy(true); setError('');
    try {
      const admin = await api.get('/dietcare/settlement/admin/all?limit=100');
      setMode('admin'); setPayouts(admin.data.data || []); return;
    } catch (_) { /* A provider account is expected to receive 403 here. */ }
    try {
      const p = await api.get('/dietcare/consultations/provider/profile');
      const n = p.data.data;
      if (!n?._id) { setMode('unavailable'); setError('No DietCare nutritionist profile is linked to this account.'); return; }
      setProfile(n);
      const e = await api.get(`/dietcare/settlement/earnings/${n._id}`);
      setEarnings(e.data.data || null); setMode('provider');
    } catch (e) { setMode('unavailable'); setError(e.response?.data?.message || 'Unable to load settlement information.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); }, []);

  async function requestSettlement() {
    if (!profile?._id) return;
    setBusy(true); setError(''); setMessage('');
    try { await api.post('/dietcare/settlement/request', { nutritionistId: profile._id }); setMessage('Settlement request submitted for admin review.'); await load(); }
    catch (e) { setError(e.response?.data?.message || 'Settlement request failed.'); }
    finally { setBusy(false); }
  }
  async function adminAction(payout, action) {
    setBusy(true); setError(''); setMessage('');
    try {
      if (action === 'approve') await api.put(`/dietcare/settlement/admin/approve/${encodeURIComponent(payout.payoutId)}`, { note: notes[payout.payoutId] || '' });
      if (action === 'paid') {
        const ref = String(transferRefs[payout.payoutId] || '').trim();
        if (!ref) { setError('Enter the confirmed bank transfer reference first.'); return; }
        await api.put(`/dietcare/settlement/admin/mark-paid/${encodeURIComponent(payout.payoutId)}`, { transferReference: ref, note: notes[payout.payoutId] || '' });
      }
      if (action === 'reject') {
        const reason = String(notes[payout.payoutId] || '').trim();
        if (!reason) { setError('Enter a rejection reason first.'); return; }
        await api.put(`/dietcare/settlement/admin/reject/${encodeURIComponent(payout.payoutId)}`, { reason });
      }
      setMessage(`Payout ${action} action completed.`); await load();
    } catch (e) { setError(e.response?.data?.message || `Unable to ${action} payout.`); }
    finally { setBusy(false); }
  }
  return <section>
    <h2>DietCare provider settlement</h2>
    <p>Provider earnings and admin payout operations. Approval is not proof of bank transfer; only a confirmed transfer reference marks a payout paid.</p>
    {error && <p role="alert" className="dcv2-error">{error}</p>}{message && <p role="status" className="dcv2-notice">{message}</p>}
    <button type="button" disabled={busy} onClick={load}>Refresh</button>
    {mode === 'loading' && <p>Loading settlement data…</p>}
    {mode === 'provider' && <>
      <p><strong>Provider:</strong> {profile.name}</p>
      <p><strong>Total completed earnings:</strong> ₹{Number(earnings?.totalEarnings || 0).toFixed(2)}</p>
      <p><strong>Awaiting payout:</strong> ₹{Number(earnings?.pendingPayout || 0).toFixed(2)}</p>
      <button type="button" disabled={busy || !(Number(earnings?.pendingPayout) > 0)} onClick={requestSettlement}>Request settlement</button>
      <h3>Completed consultations</h3><ul>{(earnings?.consultations || []).map(row => <li key={row._id}>{new Date(row.appointmentDate).toLocaleDateString()} · ₹{Number(row.providerAmount || 0).toFixed(2)} · {row.commissionPayoutStatus || 'pending'}</li>)}</ul>
    </>}
    {mode === 'admin' && <>
      <h3>Pending provider payouts</h3>
      {!payouts.length && <p>No pending payouts.</p>}
      {payouts.map(payout => <article key={payout._id} className="dcv2-card">
        <h4>{payout.providerName} · {payout.payoutId}</h4>
        <p>Gross ₹{Number(payout.amount || 0).toFixed(2)} · TDS ₹{Number(payout.tdsDeducted || 0).toFixed(2)} · Net ₹{Number(payout.netAmount || 0).toFixed(2)} · {payout.status}</p>
        <label>Admin note / rejection reason <input value={notes[payout.payoutId] || ''} onChange={e => setNotes(v => ({ ...v, [payout.payoutId]: e.target.value }))}/></label>
        {payout.status === 'pending' || payout.status === 'requested' ? <><button type="button" disabled={busy} onClick={() => adminAction(payout, 'approve')}>Approve for transfer</button><button type="button" disabled={busy} onClick={() => adminAction(payout, 'reject')}>Reject</button></> : null}
        {payout.status === 'processing' && <><label>Confirmed bank transfer reference <input value={transferRefs[payout.payoutId] || ''} onChange={e => setTransferRefs(v => ({ ...v, [payout.payoutId]: e.target.value }))}/></label><button type="button" disabled={busy} onClick={() => adminAction(payout, 'paid')}>Confirm transfer paid</button></>}
      </article>)}
    </>}
  </section>;
}

export default function DietCareAdvanced() {
  const [tab,setTab]=useState(tabs[0]);
  const [logs,setLogs]=useState([]),[lists,setLists]=useState([]),[family,setFamily]=useState([]),[progress,setProgress]=useState(null);
  const [food,setFood]=useState(''),[meal,setMeal]=useState('other'),[photo,setPhoto]=useState(null);
  const [catalogFoods,setCatalogFoods]=useState([]),[selectedFoodId,setSelectedFoodId]=useState(''),[foodQuantity,setFoodQuantity]=useState('1');
  const [message,setMessage]=useState(''),[answer,setAnswer]=useState(''),[voiceText,setVoiceText]=useState('');
  const [listTitle,setListTitle]=useState('Weekly groceries'),[listItem,setListItem]=useState(''),[activeList,setActiveList]=useState(null);
  const [familyName,setFamilyName]=useState(''),[familyConsent,setFamilyConsent]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
  const [scannerResult,setScannerResult]=useState(null);
  const [barcode,setBarcode]=useState(''),[barcodeResult,setBarcodeResult]=useState(null),[recipes,setRecipes]=useState([]);
  const [engagement,setEngagement]=useState({reminders:{enabled:false,timezone:'Asia/Kolkata',mealTimes:{breakfast:'08:00',lunch:'13:00',dinner:'20:00'},weeklySummary:true,hydration:false},goals:{dailyWaterMl:2000,dailySteps:8000}});
  const [adherence,setAdherence]=useState(null);

  async function refresh(){
    try {
      const [l,g,f,p,foods,prefs,a]=await Promise.all([
        api.get('/dietcare/v2/food-logs'),api.get('/dietcare/v2/grocery'),
        api.get('/dietcare/v2/family'),api.get('/dietcare/v2/progress/summary'),api.get('/dietcare/foods'),api.get('/dietcare/v2/engagement'),api.get('/dietcare/v2/progress/adherence')
      ]);
      setLogs(l.data.data||[]);setLists(g.data.data||[]);setFamily(f.data.data||[]);setProgress(p.data.data||null);
      setCatalogFoods(foods.data.data||[]);setEngagement(prefs.data.data||engagement);setAdherence(a.data.data||null);if(!selectedFoodId&&foods.data.data?.length)setSelectedFoodId(foods.data.data[0]._id);
      if(!activeList && g.data.data?.length)setActiveList(g.data.data[0]);
    } catch(e) { setError(e.response?.data?.message||'Some DietCare V2 data could not be loaded.'); }
  }
  useEffect(()=>{refresh();},[]);

  async function saveFood(e){
    e.preventDefault();if(!food.trim())return;setBusy(true);setError('');setNotice('');
    try { await api.post('/dietcare/v2/food-logs',{mealType:meal,source:'manual',items:[{name:food.trim(),quantity:1,unit:'serving'}]});setFood('');setNotice('Meal note saved. Add verified nutrition values when available.');await refresh(); }
    catch(e){setError(e.response?.data?.message||'Unable to save meal.');} finally{setBusy(false);}
  }
  async function saveVerifiedFood(e){
    e.preventDefault();if(!selectedFoodId)return;setBusy(true);setError('');setNotice('');
    try{await api.post('/dietcare/v2/food-logs',{mealType:meal,source:'manual',items:[{foodId:selectedFoodId,quantity:Number(foodQuantity)}]});setNotice('Meal saved. Nutrition was recalculated from the verified DietCare food catalogue.');await refresh();}
    catch(e){setError(e.response?.data?.message||'Unable to save verified food.');}finally{setBusy(false);}
  }
  async function scan(e){
    e.preventDefault();if(!photo)return;setBusy(true);setError('');setScannerResult(null);
    try{const fd=new FormData();fd.append('photo',photo);const r=await api.post('/dietcare/v2/ai/food-scan',fd,{headers:{'Content-Type':'multipart/form-data'}});setScannerResult(r.data.data);}
    catch(e){setError(e.response?.data?.message||'Scanner provider unavailable.');}finally{setBusy(false);}
  }
  async function ask(e){
    e.preventDefault();if(!message.trim())return;setBusy(true);setError('');setAnswer('');
    try{const r=await api.post('/dietcare/v2/ai/coach',{message:message.trim()});setAnswer(typeof r.data.data==='string'?r.data.data:JSON.stringify(r.data.data,null,2));setMessage('');}
    catch(e){setError(e.response?.data?.message||'AI coach unavailable.');}finally{setBusy(false);}
  }
  function listen(){
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech){setError('Voice recognition is not supported in this browser.');return;}
    const rec=new Speech();rec.lang='en-IN';rec.interimResults=false;rec.onresult=e=>setVoiceText(e.results[0][0].transcript);rec.onerror=()=>setError('Microphone recognition failed.');rec.start();
  }
  async function saveVoice(){
    if(!voiceText.trim())return;
    try{await api.post('/dietcare/v2/food-logs',{mealType:'other',source:'voice',items:[{name:voiceText.trim(),quantity:1,unit:'reported portion'}]});setVoiceText('');setNotice('Voice meal note saved. Nutrients were not inferred.');await refresh();}
    catch(e){setError(e.response?.data?.message||'Unable to save voice note.');}
  }
  async function createList(){
    try{const r=await api.post('/dietcare/v2/grocery',{title:listTitle,items:[]});setActiveList(r.data.data);await refresh();}
    catch(e){setError('Unable to create grocery list.');}
  }
  async function addItem(){
    if(!activeList||!listItem.trim())return;
    try{const r=await api.put(`/dietcare/v2/grocery/${activeList._id}`,{items:[...(activeList.items||[]),{name:listItem.trim()}]});setActiveList(r.data.data);setListItem('');await refresh();}
    catch(e){setError('Unable to save grocery item.');}
  }
  async function toggleItem(index){
    const items=activeList.items.map((x,i)=>i===index?{...x,checked:!x.checked}:x);
    try{const r=await api.put(`/dietcare/v2/grocery/${activeList._id}`,{items});setActiveList(r.data.data);await refresh();}
    catch(e){setError('Unable to update grocery checklist.');}
  }

  async function lookupBarcode(e){
    e.preventDefault();setBarcodeResult(null);setBusy(true);setError('');
    try{const r=await api.get(`/dietcare/v2/foods/barcode/${encodeURIComponent(barcode.trim())}`);setBarcodeResult(r.data.data);}
    catch(e){setError(e.response?.data?.message||'Barcode lookup failed.');}finally{setBusy(false);}
  }
  async function loadRecipes(){
    setBusy(true);setError('');
    try{const r=await api.get('/dietcare/v2/recipes');setRecipes(r.data.data||[]);}
    catch(e){setError(e.response?.data?.message||'Recipes unavailable.');}finally{setBusy(false);}
  }
  async function saveEngagement(e){
    e.preventDefault();setBusy(true);setError('');setNotice('');
    try{const r=await api.put('/dietcare/v2/engagement',engagement);setEngagement(r.data.data);setNotice(r.data.notice||'Preferences saved.');}
    catch(e){setError(e.response?.data?.message||'Unable to save preferences.');}finally{setBusy(false);}
  }

  async function addFamily(){
    try{await api.post('/dietcare/v2/family',{displayName:familyName,consent:familyConsent});setFamilyName('');setFamilyConsent(false);await refresh();}
    catch(e){setError(e.response?.data?.message||'Unable to add family profile.');}
  }

  return <main className="dcv2">
    <header><h1>DietCare – Advanced Nutrition</h1><p>Food logging, nutrition support and progress tools.</p></header>
    <nav className="dcv2-tabs">{tabs.map(x=><button key={x} className={tab===x?'active':''} onClick={()=>{setTab(x);setError('');setNotice('');}}>{x}</button>)}</nav>
    {error&&<p className="dcv2-error" role="alert">{error}</p>}{notice&&<p className="dcv2-notice" role="status">{notice}</p>}
    {tab==='Food diary'&&<section><h2>Food diary</h2><form onSubmit={saveVerifiedFood}><select value={meal} onChange={e=>setMeal(e.target.value)}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option><option value="other">Other</option></select><select value={selectedFoodId} onChange={e=>setSelectedFoodId(e.target.value)}><option value="">Choose verified catalogue food</option>{catalogFoods.map(x=><option key={x._id} value={x._id}>{x.name} · {x.servingSize}</option>)}</select><input type="number" min="0.1" max="100" step="0.1" value={foodQuantity} onChange={e=>setFoodQuantity(e.target.value)} aria-label="Number of servings"/><button disabled={busy||!selectedFoodId||!(Number(foodQuantity)>0)}>Save verified food</button></form><form onSubmit={saveFood}><input value={food} onChange={e=>setFood(e.target.value)} placeholder="Or describe food as an unverified meal note"/><button disabled={busy||!food.trim()}>Save meal note</button></form><ul>{logs.map(x=><li key={x._id}>{new Date(x.loggedAt).toLocaleString()} · {x.mealType}: {x.items?.map(i=>i.name).join(', ')} ({x.items?.some(i=>i.verified)?'verified catalogue':'estimate/note'})</li>)}</ul><small>Verified nutrition totals are calculated from the active verified food catalogue. Free-text and voice notes remain estimates and are not clinical data.</small></section>}
    {tab==='AI food scanner'&&<FoodScanner/>}
    {tab==='AI coach'&&<NutritionCoach/>}
    {tab==='Voice logging'&&<VoiceMealLogger/>}
    {tab==='Barcode & recipes'&&<section><h2>Barcode food lookup</h2><form onSubmit={lookupBarcode}><input inputMode="numeric" pattern="[0-9]{8,14}" maxLength="14" value={barcode} onChange={e=>setBarcode(e.target.value.replace(/\D/g,''))} placeholder="Enter 8–14 digit barcode"/><button disabled={busy||barcode.length<8}>Look up product</button></form>{barcodeResult&&<article><h3>{barcodeResult.name||barcodeResult.food?.name||'Product found'}</h3><p>{barcodeResult.brand||barcodeResult.food?.brandName||''}</p><pre>{JSON.stringify(barcodeResult,null,2)}</pre><small>External products are unverified until reviewed by DietCare. They cannot contribute to verified nutrition totals.</small></article>}<hr/><h2>Verified recipes</h2><button disabled={busy} onClick={loadRecipes}>Load recipes</button><ul>{recipes.map(x=><li key={x._id}><strong>{x.name}</strong> · {x.servingSize}<p>{x.recipe?.instructions}</p>{x.recipe?.prepTimeMinutes>0&&<small>Preparation: {x.recipe.prepTimeMinutes} minutes</small>}</li>)}</ul><small>Only active, verified catalogue recipes are displayed.</small></section>}
    {tab==='Reminders & goals'&&<section><h2>Reminder preferences and goals</h2><form onSubmit={saveEngagement}><label><input type="checkbox" checked={!!engagement.reminders?.enabled} onChange={e=>setEngagement(v=>({...v,reminders:{...v.reminders,enabled:e.target.checked}}))}/> Enable meal reminders</label><label>Timezone <input value={engagement.reminders?.timezone||'Asia/Kolkata'} onChange={e=>setEngagement(v=>({...v,reminders:{...v.reminders,timezone:e.target.value}}))}/></label>{['breakfast','lunch','dinner'].map(k=><label key={k}>{k} time <input type="time" value={engagement.reminders?.mealTimes?.[k]||'08:00'} onChange={e=>setEngagement(v=>({...v,reminders:{...v.reminders,mealTimes:{...v.reminders.mealTimes,[k]:e.target.value}}}))}/></label>)}<label><input type="checkbox" checked={!!engagement.reminders?.weeklySummary} onChange={e=>setEngagement(v=>({...v,reminders:{...v.reminders,weeklySummary:e.target.checked}}))}/> Weekly summary preference</label><label><input type="checkbox" checked={!!engagement.reminders?.hydration} onChange={e=>setEngagement(v=>({...v,reminders:{...v.reminders,hydration:e.target.checked}}))}/> Hydration reminder preference</label><label>Daily water goal (ml) <input type="number" min="0" max="10000" value={engagement.goals?.dailyWaterMl??2000} onChange={e=>setEngagement(v=>({...v,goals:{...v.goals,dailyWaterMl:Number(e.target.value)}}))}/></label><label>Daily steps goal <input type="number" min="0" max="100000" value={engagement.goals?.dailySteps??8000} onChange={e=>setEngagement(v=>({...v,goals:{...v.goals,dailySteps:Number(e.target.value)}}))}/></label><button disabled={busy}>Save preferences</button></form><small>These preferences are saved. Actual push/SMS/email delivery requires the later shared notification-service integration.</small></section>}
    {tab==='Grocery'&&<GroceryManager/>}
    {tab==='Progress'&&<ProgressInsights/>}
    {tab==='Family'&&<FamilyProfiles/>}
    {tab==='Corporate enrolment'&&<CorporateEmployeeEnrollment/>}
    {tab==='Settlement'&&<DietCareSettlementPanel/>}
    {tab==='Clinical health hub'&&<ClinicalNutritionHub/>}
  </main>;
}
