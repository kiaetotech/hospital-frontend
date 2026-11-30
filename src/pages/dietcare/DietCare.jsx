import React, { useEffect, useMemo, useState } from 'react';
import {
  getDietCareProfile, saveDietCareProfile, startDietCareTrial, generateDietCarePlan,
  getLatestDietCarePlan, changeDietCareMeal, trackDietCareDay, getDietCareProgress,
  getDietCareMembership, createDietCareMembershipOrder, verifyDietCareMembership,
  getDietCarePendingReviews, reviewDietCarePlan, rateDietCarePlan, runDietCareSafetyCheck, getDietCarePromotions, getDietCareFoods, getDietCareHomeFoodCatalog,
  sendDietCareFeedback, getMyDietCareFeedback, submitDietCareComplaint, getMyDietCareComplaints
} from '../../services/api';

const initial = {
  age: '', sex: 'male', heightCm: '', weightKg: '', targetWeightKg: '', targetDate: '', activityLevel: 'light', goal: 'general_wellness',
  conditions: [], foodPreference: 'no_preference', allergies: [], dislikes: [], region: 'Maharashtra',
  budgetPerDay: 200, mealSourcePreference: 'home_cooked_first', mealPreparer: 'family', preferredCuisines: [], regionalFoodsPriority: true, wakeTime: '07:00', workStart: '09:00', workEnd: '18:00', cookingAvailability: 'medium',
  productRecommendations: false, disclaimerAcceptedAt: null
};

const conditions = ['Diabetes','Hypertension','PCOS/PCOD','Thyroid','High Cholesterol','Fatty Liver','Heart Disease','Kidney Disease','Gut Health','Arthritis','Weight Management','General Wellness'];

export default function DietCare() {
  const [profile, setProfile] = useState(initial);
  const [plan, setPlan] = useState(null);
  const [membership, setMembership] = useState(null);
  const [progress, setProgress] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [foodQuery, setFoodQuery] = useState('');
  const [foods, setFoods] = useState([]);
  const [foodSearchLoading, setFoodSearchLoading] = useState(false);
  const [safetyResult, setSafetyResult] = useState(null);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [complaint, setComplaint] = useState({ category:'technical', subject:'', message:'' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);

  const user = useMemo(() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } }, []);

  const load = async () => {
    try {
      const [p, m, latest, pr, fb, cp, promo] = await Promise.all([
        getDietCareProfile(), getDietCareMembership(), getLatestDietCarePlan(), getDietCareProgress(),
        getMyDietCareFeedback(), getMyDietCareComplaints(), getDietCarePromotions().catch(() => ({ data: { data: [] } }))
      ]);
      if (p.data?.data) setProfile(v => ({ ...v, ...p.data.data }));
      setMembership(m.data?.data || null); setPlan(latest.data?.data || null); setProgress(pr.data?.data || []);
      setFeedback(fb.data?.data || []); setComplaints(cp.data?.data || []); setPromotions(promo.data?.data || []);
      if (user.role === 'admin') setAdminMode(true);
    } catch (e) {
      if (e.response?.status === 401) setMessage('Your session has expired. Please log in again to continue.');
      else setMessage(e.response?.data?.message || 'Could not load DietCare.');
    }
  };
  useEffect(() => { load(); }, []);

  const update = (key, value) => setProfile(v => ({ ...v, [key]: value }));
  const toggleCondition = c => setProfile(v => ({ ...v, conditions: v.conditions.includes(c) ? v.conditions.filter(x => x !== c) : [...v.conditions, c] }));

  const beginTrial = async () => {
    setLoading(true); setMessage('');
    try { const r = await startDietCareTrial(); setMembership(r.data.data); setMessage('Your 3-day DietCare trial is active.'); }
    catch(e) { setMessage(e.response?.data?.message || 'Could not start trial.'); }
    finally { setLoading(false); }
  };

  const runSafety = async () => {
    setLoading(true); setMessage('Checking your goal and health profile…');
    try {
      const finalProfile = { ...profile, conditions: [...(profile.conditions || []), ...(profile._otherConditions || '').split(',').map(x=>x.trim()).filter(Boolean)] };
      const r = await runDietCareSafetyCheck(finalProfile);
      setSafetyResult(r.data?.data || null);
      setMessage(r.data?.data?.safety?.blocked ? (r.data?.data?.safety?.warnings?.[0] || 'DietCare cannot automate this goal.') : 'Safety check completed.');
    } catch(e) { setMessage(e.response?.data?.message || 'Safety check failed.'); }
    finally { setLoading(false); }
  };

  const searchFoods = async () => {
    setFoodSearchLoading(true);
    try { const r = await getDietCareFoods(foodQuery); setFoods(r.data?.data || []); }
    catch(e) { setMessage(e.response?.data?.message || 'Food search failed.'); }
    finally { setFoodSearchLoading(false); }
  };

  const generate = async () => {
    if (!profile.age || !profile.heightCm || !profile.weightKg) return setMessage('Please enter age, height and weight.');
    if (!profile.disclaimerAcceptedAt) return setMessage('Please accept the nutrition disclaimer.');
    setLoading(true); setMessage('Building your personalized plan…');
    try {
      const finalProfile = { ...profile, conditions: [...(profile.conditions || []), ...(profile._otherConditions || '').split(',').map(x=>x.trim()).filter(Boolean)] };
      if (finalProfile.goal === 'weight_loss' && finalProfile.targetWeightKg && finalProfile.targetDate) {
        const w = Number(finalProfile.weightKg);
        const h = Number(finalProfile.heightCm) / 100;
        const tw = Number(finalProfile.targetWeightKg);
        const weeks = (new Date(finalProfile.targetDate) - new Date()) / (7 * 24 * 60 * 60 * 1000);
        const targetBmi = tw / (h * h);
        const requestedWeeklyLoss = weeks > 0 ? (w - tw) / weeks : Infinity;
        if (tw < w && (targetBmi < 18.5 || weeks <= 0 || requestedWeeklyLoss > 1)) {
          setMessage('⚠️ This goal may not be suitable for your current health profile. DietCare will not generate an extreme weight-loss plan. Please choose a safer target or consult a qualified healthcare professional.');
          return;
        }
      }
      await saveDietCareProfile(finalProfile);
      const r = await generateDietCarePlan(finalProfile);
      setPlan(r.data.data); setSelectedDay(0);
      setMessage(r.data.data?.status === 'pending_review' ? 'Plan generated and placed in professional-review workflow.' : 'Your personalized plan is ready.');
    } catch(e) { setMessage(e.response?.data?.message || 'Plan generation failed.'); }
    finally { setLoading(false); }
  };

  const changeMeal = async (dayIndex, mealIndex) => {
    try { const r = await changeDietCareMeal(plan._id, { dayIndex, mealIndex }); setPlan(r.data.data); setMessage('Meal changed and daily nutrition recalculated.'); }
    catch(e) { setMessage(e.response?.data?.message || 'Could not change this meal.'); }
  };

  const markDay = async () => {
    if (!plan?.days?.[selectedDay]) return;
    const day = plan.days[selectedDay];
    const meals = day.meals.map(m => ({ mealType: m.mealType, completed: true }));
    try {
      const r = await trackDietCareDay({ planId: plan._id, date: day.date, meals, compliancePercent: 100 });
      setProgress(v => [r.data.data, ...v.filter(x => String(x._id) !== String(r.data.data._id))]);
      setMessage('Selected day marked complete.');
    } catch(e) { setMessage(e.response?.data?.message || 'Tracking failed.'); }
  };

  const subscribe = async (planName) => {
    setLoading(true); setMessage('Opening secure payment…');
    try {
      const script = await new Promise(resolve => {
        if (window.Razorpay) return resolve(true);
        const s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.onload = () => resolve(true); s.onerror = () => resolve(false); document.body.appendChild(s);
      });
      if (!script) throw new Error('Payment gateway could not load.');
      const r = await createDietCareMembershipOrder(planName);
      const { order, key_id, membershipId, user: u } = r.data;
      const rz = new window.Razorpay({
        key:key_id, amount:order.amount, currency:order.currency, name:'HospitalHub DietCare',
        description:`DietCare ${planName} membership`, order_id:order.id,
        prefill:{name:u?.name||user.name||'',email:u?.email||user.email||'',contact:(u?.phone||user.phone||'').replace('+91','')},
        handler: async response => {
          try {
            const v = await verifyDietCareMembership({...response, membershipId});
            setMembership(v.data.data); setMessage('Payment verified and membership activated.');
          } catch(e) { setMessage(e.response?.data?.message || 'Payment verification failed. Do not retry until the payment status is checked.'); }
        },
        modal:{ondismiss:()=>setMessage('Payment window closed. If money was deducted, do not pay again until the membership status is checked.')}
      });
      rz.open();
    } catch(e) { setMessage(e.response?.data?.message || e.message || 'Membership payment could not be started.'); }
    finally { setLoading(false); }
  };

  const submitRating = async () => {
    if (!plan?._id || !rating) return setMessage('Please select a rating from 1 to 5.');
    try { const r = await rateDietCarePlan({ planId: plan._id, rating, comment: ratingComment, category:'plan_quality' }); setFeedback(v => [r.data.data, ...v.filter(x => String(x._id) !== String(r.data.data._id))]); setRatingComment(''); setMessage('Thank you. Your rating was submitted.'); }
    catch(e) { setMessage(e.response?.data?.message || 'Rating could not be submitted.'); }
  };

  const submitFeedback = async () => {
    if (!feedbackComment.trim()) return setMessage('Please enter your feedback.');
    try { const r = await sendDietCareFeedback({ planId: plan?._id, comment: feedbackComment, category:'usability' }); setFeedback(v => [r.data.data, ...v]); setFeedbackComment(''); setMessage('Feedback submitted successfully.'); }
    catch(e) { setMessage(e.response?.data?.message || 'Feedback could not be submitted.'); }
  };

  const submitComplaint = async () => {
    if (!complaint.subject.trim() || !complaint.message.trim()) return setMessage('Complaint subject and details are required.');
    try { const r = await submitDietCareComplaint({ ...complaint, planId: plan?._id, membershipId: membership?._id }); setComplaints(v => [r.data.data, ...v]); setComplaint({ category:'technical', subject:'', message:'' }); setMessage('Complaint submitted. You can track its status below.'); }
    catch(e) { setMessage(e.response?.data?.message || 'Complaint could not be submitted.'); }
  };

  const loadReviews = async () => { try { const r = await getDietCarePendingReviews(); setReviews(r.data?.data || []); } catch(e) { setMessage(e.response?.data?.message || 'Could not load review queue.'); } };
  const review = async (id, decision) => { try { await reviewDietCarePlan(id,{decision}); await loadReviews(); if (plan?._id === id) await load(); } catch(e) { setMessage(e.response?.data?.message || 'Review failed.'); } };

  const activeDay = plan?.days?.[selectedDay];
  const activeMembership = membership && ['trial','active'].includes(membership.status) && membership.expiresAt && new Date(membership.expiresAt) >= new Date();

  return <div style={{maxWidth:1180,margin:'0 auto',padding:'28px 18px',fontFamily:'Arial,sans-serif'}}>
    <div style={{borderRadius:20,padding:28,background:'#0f766e',color:'#fff',marginBottom:22}}>
      <div style={{fontSize:14,opacity:.9}}>HospitalHub • Nutrition</div><h1 style={{margin:'6px 0'}}>DietCare</h1>
      <p style={{margin:0,maxWidth:760}}>Personalized Indian meal planning based on your body, goal, preferences, region, budget and selected health requirements.</p>
    </div>
    {message && <div style={{padding:12,background:'#f0fdfa',border:'1px solid #99f6e4',borderRadius:10,marginBottom:18}}>{message}</div>}

    <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(300px,.8fr)',gap:20}}>
      <section style={card}><h2>1. Your nutrition profile</h2>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:12}}>
          
{[['age','Age'],['heightCm','Height (cm)'],['weightKg','Weight (kg)'],['targetWeightKg','Target weight (kg)'],['targetDate','Target date'],['budgetPerDay','Budget/day (₹)']].map(([k,l]) => (
  <label key={k}>
    {l}
    <input
      value={
        k === 'targetDate' && profile[k]
          ? String(profile[k]).slice(0, 10)
          : profile[k] || ''
      }
      onChange={e => update(k, e.target.value)}
      type={k === 'targetDate' ? 'date' : 'number'}
      min={k === 'targetWeightKg' ? 20 : undefined}
      style={input}
    />
  </label>
))}

          <label>Sex<select value={profile.sex} onChange={e=>update('sex',e.target.value)} style={input}><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></label>
          <label>Activity<select value={profile.activityLevel} onChange={e=>update('activityLevel',e.target.value)} style={input}><option value="sedentary">Sedentary</option><option value="light">Light</option><option value="moderate">Moderate</option><option value="high">High</option></select></label>
          <label>Goal<select value={profile.goal} onChange={e=>update('goal',e.target.value)} style={input}><option value="general_wellness">General wellness</option><option value="weight_loss">Weight loss</option><option value="weight_gain">Weight gain</option><option value="weight_maintenance">Weight maintenance</option><option value="cholesterol">Cholesterol</option><option value="fitness">Fitness</option><option value="disease_management">Health condition nutrition</option></select></label>
          <label>Food preference<select value={profile.foodPreference} onChange={e=>update('foodPreference',e.target.value)} style={input}><option value="no_preference">No preference</option><option value="vegetarian">Vegetarian</option><option value="eggetarian">Eggetarian</option><option value="non_vegetarian">Non-vegetarian</option><option value="vegan">Vegan</option></select></label>
        </div>
        <h3>Health requirements</h3>
        <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{conditions.map(c=><button key={c} type="button" onClick={()=>toggleCondition(c)} style={{...chip,background:profile.conditions.includes(c)?'#ccfbf1':'#f5f5f5'}}>{profile.conditions.includes(c)?'✓ ':''}{c}</button>)}</div>
        <label style={{display:'block',marginTop:12}}>Other health conditions (comma separated)<input value={profile._otherConditions || ''} onChange={e=>update('_otherConditions',e.target.value)} style={input}/></label>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginTop:14}}><label>Region<input value={profile.region} onChange={e=>update('region',e.target.value)} style={input}/></label><label>Home-food preference<select value={profile.mealSourcePreference} onChange={e=>update('mealSourcePreference',e.target.value)} style={input}><option value="home_cooked_first">Home-cooked first</option><option value="mostly_home_cooked">Mostly home-cooked</option><option value="mixed">Mix home & outside</option><option value="outside_food">Frequently outside</option><option value="ready_to_eat">Ready-to-eat</option></select></label><label>Cooking availability<select value={profile.cookingAvailability} onChange={e=>update('cookingAvailability',e.target.value)} style={input}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div>
        <label style={{display:'block',marginTop:14}}>Allergies (comma separated)<input value={(profile.allergies||[]).join(', ')} onChange={e=>update('allergies',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))} style={input}/></label>
        <label style={{display:'block',marginTop:14}}>Preferred cuisines (comma separated)<input value={(profile.preferredCuisines||[]).join(', ')} onChange={e=>update('preferredCuisines',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))} placeholder="e.g. Maharashtrian, Gujarati, South Indian" style={input}/></label>
        <label style={{display:'block',marginTop:14}}>Foods you dislike<input value={(profile.dislikes||[]).join(', ')} onChange={e=>update('dislikes',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))} style={input}/></label>
        <label style={{display:'block',marginTop:16}}><input type="checkbox" checked={!!profile.productRecommendations} onChange={e=>update('productRecommendations',e.target.checked)} /> Show optional product/affiliate recommendations separately from my core diet.</label>
        <label style={{display:'block',marginTop:14}}><input type="checkbox" checked={!!profile.disclaimerAcceptedAt} onChange={e=>update('disclaimerAcceptedAt',e.target.checked?new Date().toISOString():null)} /> I understand DietCare provides nutrition guidance and does not diagnose, prescribe or replace medical care.</label>
        <div style={{display:'flex',gap:10,marginTop:18,flexWrap:'wrap'}}>{!activeMembership && <button onClick={beginTrial} disabled={loading} style={primary}>{loading?'Please wait…':'Start free 3-day trial'}</button>}<button onClick={runSafety} disabled={loading} style={secondary}>{loading?'Checking…':'Check goal safety'}</button><button onClick={generate} disabled={loading} style={primary}>{loading?'Generating…':'Generate my meal plan'}</button></div>
      </section>

      <aside style={{...card,height:'fit-content'}}><h2>Membership & payment</h2><p>{membership ? `${membership.plan.toUpperCase()} • ${membership.status} • ${membership.expiresAt ? `expires ${new Date(membership.expiresAt).toLocaleDateString()}` : ''}` : 'Start with a free 3-day trial.'}</p>
        <div style={{display:'grid',gap:8}}>{[['monthly',199],['quarterly',499],['yearly',1499]].map(([p,a])=><button key={p} disabled={loading} onClick={()=>subscribe(p)} style={secondary}>{activeMembership?'Renew ':''}{p[0].toUpperCase()+p.slice(1)} — ₹{a}</button>)}</div>
        <hr style={{margin:'20px 0'}}/><h3>Payment safety</h3><p style={{fontSize:13,lineHeight:1.5}}>Payment is verified server-side. If checkout closes after money is deducted, check membership status before attempting another payment.</p>
        <h3>Commercial separation</h3><p style={{fontSize:13,lineHeight:1.5}}>Optional affiliate/product suggestions never control the core meal recommendation.</p>
      </aside>
    </div>

    {safetyResult && <section style={{...card,marginTop:22}}><h2>Safety check</h2><div><b>{safetyResult.safety?.blocked ? 'Not suitable for automated planning' : safetyResult.safety?.requiresProfessionalReview ? 'Professional review required' : 'Suitable for automated planning'}</b></div>{(safetyResult.safety?.warnings||[]).map((w,i)=><p key={i} style={{margin:'6px 0',color:'#92400e'}}>{w}</p>)}{safetyResult.targets && <p style={{fontSize:13}}>Estimated target: {safetyResult.targets.calories} kcal/day • Protein {safetyResult.targets.proteinG}g • Carbs {safetyResult.targets.carbsG}g • Fat {safetyResult.targets.fatG}g.</p>}</section>}

    <section style={{...card,marginTop:22}}><h2>Verified food search</h2><p style={{fontSize:13,color:'#555'}}>Search the verified natural-food database. Sponsored products are never included in this nutrition search.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><input value={foodQuery} onChange={e=>setFoodQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')searchFoods();}} placeholder="Search food, local name or tag" style={{...input,flex:1,minWidth:220}}/><button onClick={searchFoods} disabled={foodSearchLoading} style={secondary}>{foodSearchLoading?'Searching…':'Search'}</button></div>{foods.length>0&&<div style={{display:'grid',gap:8,marginTop:12}}>{foods.map(f=><div key={f._id} style={{padding:10,border:'1px solid #e5e7eb',borderRadius:9}}><b>{f.name}</b><div style={{fontSize:12,color:'#555'}}>{f.servingSize} • {f.nutrition?.calories||0} kcal • {f.nutrition?.proteinG||0}g protein</div></div>)}</div>}</section>

    {plan && <section style={{...card,marginTop:22}}><div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><div><h2 style={{marginBottom:4}}>Your {plan.days.length}-day plan</h2><div>Risk: <b>{plan.riskLevel}</b> • Status: <b>{plan.status}</b></div></div><button onClick={markDay} style={primary}>Mark selected day complete</button></div>
      {plan.requiresProfessionalReview && <div style={{marginTop:12,padding:12,background:'#fff7ed',borderRadius:10}}><b>Professional review required.</b> This plan stays in review until an authorized reviewer approves it. It is not a diagnosis or treatment plan.</div>}
      {plan.safety?.blocked && <div style={{marginTop:12,padding:12,background:'#fee2e2',borderRadius:10}}><b>Plan blocked for safety.</b> {plan.safety.reasons?.join(' ')}</div>}
      <div style={{display:'flex',gap:8,overflowX:'auto',margin:'18px 0'}}>{plan.days.map((d,i)=><button key={i} onClick={()=>setSelectedDay(i)} style={{...chip,background:i===selectedDay?'#0f766e':'#f5f5f5',color:i===selectedDay?'#fff':'#222'}}>Day {i+1}</button>)}</div>
      {activeDay && <div><h3>{new Date(activeDay.date).toLocaleDateString()}</h3><div style={{display:'grid',gap:10}}>{activeDay.meals.map((m,i)=><div key={i} style={{padding:14,border:'1px solid #e5e7eb',borderRadius:12}}><div style={{display:'flex',justifyContent:'space-between',gap:10}}><b>{m.mealType.replace('_',' ')}</b><button onClick={()=>changeMeal(selectedDay,i)} style={{...chip,fontSize:12}}>Change this meal</button></div><div style={{marginTop:7}}>{m.title}</div><div style={{fontSize:13,color:'#555',marginTop:4}}>{m.items?.map(x=>`${x.name} (${x.serving})`).join(', ')}</div><div style={{fontSize:12,color:'#777',marginTop:5}}>Alternative: {m.alternatives?.map(x=>x.name).join(', ') || '—'}</div></div>)}</div><div style={{marginTop:14,padding:12,background:'#f8fafc',borderRadius:10}}>Estimated daily nutrition: <b>{activeDay.dailyNutrition?.calories || 0} kcal</b> • Protein {activeDay.dailyNutrition?.proteinG || 0}g • Carbs {activeDay.dailyNutrition?.carbsG || 0}g • Fat {activeDay.dailyNutrition?.fatG || 0}g • Fibre {activeDay.dailyNutrition?.fiberG || 0}g. Target: {plan.targets?.calories || 0} kcal.</div></div>}
    </section>}

    {profile.productRecommendations && promotions.length>0 && <section style={{...card,marginTop:22}}><h2>Sponsored recommendations</h2><p style={{fontSize:13,color:'#555'}}>Sponsored placements are paid advertisements and are kept separate from your nutrition calculation, safety assessment and professional review.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12}}>{promotions.map(p=><div key={p._id} style={{padding:14,border:'1px solid #e5e7eb',borderRadius:12}}><div style={{fontSize:11,fontWeight:700}}>SPONSORED</div><b>{p.name}</b><div style={{fontSize:13,color:'#555'}}>{p.brandName||p.advertiserName||'Partner'}</div>{p.productUrl&&<a href={p.productUrl} target="_blank" rel="noreferrer">View offer</a>}</div>)}</div></section>}

    {plan && <section style={{...card,marginTop:22}}><h2>Rating & feedback</h2><div style={{display:'flex',gap:6,margin:'10px 0'}}>{[1,2,3,4,5].map(n=><button key={n} type="button" onClick={()=>setRating(n)} style={{...chip,background:n<=rating?'#fbbf24':'#f3f4f6'}}>{n} ★</button>)}</div><textarea value={ratingComment} onChange={e=>setRatingComment(e.target.value)} placeholder="Optional rating comment" style={{...input,minHeight:70}}/><button onClick={submitRating} style={{...primary,marginTop:8}}>Submit rating</button><hr style={{margin:'18px 0'}}/><textarea value={feedbackComment} onChange={e=>setFeedbackComment(e.target.value)} placeholder="Tell us what worked or what should be improved" style={{...input,minHeight:90}}/><button onClick={submitFeedback} style={{...secondary,marginTop:8}}>Send feedback</button>{feedback.length>0&&<p style={{fontSize:13,color:'#555'}}>Your latest feedback status: {feedback[0].status}.</p>}</section>}

    <section style={{...card,marginTop:22}}><h2>Complaint / support</h2><p style={{fontSize:13,color:'#555'}}>Use this for payment, plan, meal, technical or service issues. Do not include emergency medical information here.</p><div style={{display:'grid',gap:10}}><select value={complaint.category} onChange={e=>setComplaint(v=>({...v,category:e.target.value}))} style={input}>{['technical','payment','membership','plan','meal','professional_review','other'].map(x=><option key={x} value={x}>{x.replace('_',' ')}</option>)}</select><input value={complaint.subject} onChange={e=>setComplaint(v=>({...v,subject:e.target.value}))} placeholder="Subject" style={input}/><textarea value={complaint.message} onChange={e=>setComplaint(v=>({...v,message:e.target.value}))} placeholder="Describe the issue" style={{...input,minHeight:100}}/><button onClick={submitComplaint} style={danger}>Submit complaint</button></div>{complaints.length>0&&<div style={{marginTop:18}}><b>My complaints</b>{complaints.slice(0,5).map(c=><div key={c._id} style={{padding:'10px 0',borderTop:'1px solid #eee'}}><div>{c.subject} — <b>{c.status}</b></div>{c.adminResponse&&<div style={{fontSize:13,color:'#555'}}>Response: {c.adminResponse}</div>}</div>)}</div>}</section>

    {progress.length>0 && <section style={{...card,marginTop:22}}><h2>Progress</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:10}}>{progress.slice(0,7).map(x=><div key={x._id} style={{padding:12,background:'#f8fafc',borderRadius:10}}><b>{new Date(x.date).toLocaleDateString()}</b><div>{x.compliancePercent || 0}% compliance</div>{x.weightKg&&<div>{x.weightKg} kg</div>}</div>)}</div></section>}

    {adminMode && <section style={{...card,marginTop:22}}><div style={{display:'flex',justifyContent:'space-between'}}><h2>DietCare review queue</h2><button onClick={loadReviews} style={secondary}>Refresh</button></div>{reviews.length===0?<p>No pending plans loaded. Click Refresh.</p>:reviews.map(r=><div key={r._id} style={{padding:12,borderTop:'1px solid #eee'}}><b>{r._id}</b><div>Risk: {r.riskLevel} • {r.profileSnapshot?.conditions?.join(', ')||'General'}</div><button onClick={()=>review(r._id,'approved')} style={primary}>Approve</button> <button onClick={()=>review(r._id,'rejected')} style={danger}>Reject</button></div>)}</section>}
  </div>;
}

const card={border:'1px solid #ddd',borderRadius:16,padding:20};
const input={display:'block',width:'100%',boxSizing:'border-box',padding:'10px 12px',marginTop:5,border:'1px solid #d1d5db',borderRadius:8,background:'#fff'};
const primary={border:0,borderRadius:9,padding:'10px 16px',background:'#0f766e',color:'#fff',cursor:'pointer'};
const secondary={border:'1px solid #0f766e',borderRadius:9,padding:'10px 14px',background:'#fff',color:'#0f766e',cursor:'pointer'};
const danger={border:0,borderRadius:9,padding:'10px 14px',background:'#b91c1c',color:'#fff',cursor:'pointer'};
const chip={border:0,borderRadius:999,padding:'8px 12px',cursor:'pointer'};
