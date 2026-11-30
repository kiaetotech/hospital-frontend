import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getDietCarePendingReviews, reviewDietCarePlan,
  getDietCareAdminFoods, getDietCareAdminFeedback, updateDietCareAdminFeedback,
  getDietCareAdminComplaints, updateDietCareAdminComplaint,
  getDietCareAdminMemberships, refundDietCareAdminMembership,
  getDietCareAdminPromotions, verifyDietCareFood, updateDietCareAdminPromotion, createDietCareAdminFood, updateDietCareAdminFood, deactivateDietCareAdminFood, createDietCareAdminPromotion, getDietCareAdminReviewers, createDietCareAdminReviewer, updateDietCareAdminReviewer, getDietCareAdminReport, getDietCareAdminNutritionists, createDietCareAdminNutritionist, updateDietCareAdminNutritionist, getDietCareAdminConsultationBookings
} from '../../services/api';

const AdminDietCare = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('reviews');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [reviews, setReviews] = useState([]);
  const [foods, setFoods] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [report, setReport] = useState(null);
  const [nutritionists, setNutritionists] = useState([]);
  const [consultationBookings, setConsultationBookings] = useState([]);
  const [reviewerForm, setReviewerForm] = useState({userId:'',professionalType:'registered_dietitian',qualification:'',registrationNumber:'',registrationAuthority:'',verified:true});
  const [promotionForm, setPromotionForm] = useState({name:'',brandName:'',advertiserName:'',adCategory:'protein',productUrl:'',sponsorName:'',campaignId:'',label:'Sponsored',startAt:'',endAt:''});
  const [foodForm, setFoodForm] = useState({ name:'', servingSize:'1 serving', category:'meal', mealTypes:'breakfast,lunch,dinner', calories:'', proteinG:'', carbsG:'', fatG:'', fiberG:'', sourceName:'', sourceReference:'' });

  const load = useCallback(async () => {
    setLoading(true); setMessage('');
    try {
      const [r, f, fb, c, m, p, rv, rp, np, cb] = await Promise.all([
        getDietCarePendingReviews(), getDietCareAdminFoods(), getDietCareAdminFeedback(),
        getDietCareAdminComplaints(), getDietCareAdminMemberships(), getDietCareAdminPromotions(),
        getDietCareAdminReviewers(), getDietCareAdminReport(), getDietCareAdminNutritionists(), getDietCareAdminConsultationBookings()
      ]);
      setReviews(r.data?.data || []); setFoods(f.data?.data || []); setFeedback(fb.data?.data || []);
      setComplaints(c.data?.data || []); setMemberships(m.data?.data || []); setPromotions(p.data?.data || []);
      setReviewers(rv.data?.data || []); setReport(rp.data?.data || null); setNutritionists(np.data?.data || []); setConsultationBookings(cb.data?.data || []);
    } catch (e) {
      if (e.response?.status === 401 || e.response?.status === 403) navigate('/admin/login');
      setMessage(e.response?.data?.message || 'Could not load DietCare admin data.');
    } finally { setLoading(false); }
  }, [navigate]);

  useEffect(() => { load(); }, [load]);

  const review = async (id, decision) => {
    try { await reviewDietCarePlan(id, { decision, notes: decision === 'approved' ? 'Reviewed by HospitalHub admin reviewer.' : 'Plan rejected during safety review.' }); await load(); }
    catch (e) { setMessage(e.response?.data?.message || 'Review failed.'); }
  };
  const updateFeedback = async (id, status) => {
    try { await updateDietCareAdminFeedback(id, { status }); await load(); }
    catch (e) { setMessage(e.response?.data?.message || 'Feedback update failed.'); }
  };
  const updateComplaint = async (id, status) => {
    const response = window.prompt('Admin response (optional):', '');
    try { await updateDietCareAdminComplaint(id, { status, adminResponse: response || '' }); await load(); }
    catch (e) { setMessage(e.response?.data?.message || 'Complaint update failed.'); }
  };
  const refund = async (m) => {
    if (!window.confirm(`Refund ₹${m.amount} for ${m.userId?.email || 'this membership'}?`)) return;
    const reason = window.prompt('Refund reason:', 'DietCare membership refund');
    try { await refundDietCareAdminMembership(m._id, { reason: reason || 'Admin refund' }); await load(); setMessage('Refund submitted to Razorpay.'); }
    catch (e) { setMessage(e.response?.data?.message || 'Refund failed.'); }
  };

  const verifyFood = async (id, decision) => {
    const sourceName = window.prompt('Nutrition source name:', '');
    const sourceReference = window.prompt('Nutrition source reference (URL/document citation):', '');
    if (decision === 'verified' && (!sourceName || !sourceReference)) return setMessage('A documented nutrition source is required before verification.');
    try { await verifyDietCareFood(id, { decision, sourceName, sourceReference }); await load(); } catch (e) { setMessage(e.response?.data?.message || 'Food verification failed.'); }
  };
  const addFood = async () => {
    try {
      const f=foodForm;
      await createDietCareAdminFood({name:f.name,servingSize:f.servingSize,category:f.category,mealTypes:f.mealTypes.split(',').map(x=>x.trim()).filter(Boolean),foodType:'natural',homemade:true,preparationStyle:'home_cooked',vegetarian:true,active:true,nutrition:{calories:Number(f.calories),proteinG:Number(f.proteinG||0),carbsG:Number(f.carbsG||0),fatG:Number(f.fatG||0),fiberG:Number(f.fiberG||0)},verification:{status:'pending',sourceName:f.sourceName,sourceReference:f.sourceReference}});
      setFoodForm({ name:'', servingSize:'1 serving', category:'meal', mealTypes:'breakfast,lunch,dinner', calories:'', proteinG:'', carbsG:'', fatG:'', fiberG:'', sourceName:'', sourceReference:'' });
      await load(); setMessage('Food record created in pending verification state.');
    } catch(e) { setMessage(e.response?.data?.message || 'Could not create food record.'); }
  };
  const togglePromotion = async (p) => { try { await updateDietCareAdminPromotion(p._id,{active:!p.active}); await load(); } catch(e) { setMessage(e.response?.data?.message || 'Promotion update failed.'); } };

  const editFood = async (food) => {
    const calories = window.prompt('Calories per serving:', String(food.nutrition?.calories ?? ''));
    if (calories === null) return;
    try { await updateDietCareAdminFood(food._id, { 'nutrition.calories': Number(calories) }); await load(); } catch(e) { setMessage(e.response?.data?.message || 'Food update failed.'); }
  };
  const deactivateFood = async (food) => { if (!window.confirm(`Deactivate ${food.name}?`)) return; try { await deactivateDietCareAdminFood(food._id); await load(); } catch(e) { setMessage(e.response?.data?.message || 'Food deactivation failed.'); } };
  const addReviewer = async () => { try { await createDietCareAdminReviewer(reviewerForm); setReviewerForm({userId:'',professionalType:'registered_dietitian',qualification:'',registrationNumber:'',registrationAuthority:'',verified:true}); await load(); setMessage('DietCare reviewer added.'); } catch(e) { setMessage(e.response?.data?.message || 'Reviewer creation failed.'); } };
  const toggleReviewer = async (r) => { try { await updateDietCareAdminReviewer(r._id,{active:!r.active}); await load(); } catch(e) { setMessage(e.response?.data?.message || 'Reviewer update failed.'); } };
  const addPromotion = async () => { try { await createDietCareAdminPromotion({ ...promotionForm, affiliate:{enabled:true,sponsored:true,sponsorName:promotionForm.sponsorName,campaignId:promotionForm.campaignId,label:promotionForm.label,startAt:promotionForm.startAt||undefined,endAt:promotionForm.endAt||undefined}, nutrition:{calories:0} }); setPromotionForm({name:'',brandName:'',advertiserName:'',adCategory:'protein',productUrl:'',sponsorName:'',campaignId:'',label:'Sponsored',startAt:'',endAt:''}); await load(); setMessage('Sponsored promotion created.'); } catch(e) { setMessage(e.response?.data?.message || 'Promotion creation failed.'); } };

  const tabs = [['reviews','Professional Review'],['foods','Food Verification'],['memberships','Memberships & Refunds'],['promotions','Sponsored Promotions'],['feedback','Feedback'],['complaints','Complaints'],['report','Reports'],['reviewers','Reviewers'],['nutritionists','Nutritionists'],['consultations','Consultations']];
  return <div style={{maxWidth:1250,margin:'0 auto',padding:'24px',fontFamily:'Arial,sans-serif'}}>
    <div style={{background:'#0f766e',color:'#fff',borderRadius:18,padding:24,marginBottom:18}}>
      <div style={{fontSize:13,opacity:.85}}>HospitalHub Admin</div><h1 style={{margin:'6px 0'}}>DietCare Control Center</h1>
      <p style={{margin:0}}>Review safety workflows, verify nutrition data, manage memberships/refunds and control sponsored placements.</p>
    </div>
    {message && <div style={{padding:12,background:'#fff7ed',border:'1px solid #fed7aa',borderRadius:10,marginBottom:14}}>{message}</div>}
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:18}}>{tabs.map(([id,label])=><button key={id} onClick={()=>setTab(id)} style={{...btn,background:tab===id?'#0f766e':'#fff',color:tab===id?'#fff':'#0f766e'}}>{label}</button>)}<button onClick={load} style={btn}>{loading?'Refreshing…':'Refresh'}</button></div>

    {tab==='reviews' && <Panel title={`Pending professional review (${reviews.length})`}>
      {reviews.length===0?<Empty text="No pending plans."/>:reviews.map(x=><Item key={x._id}><b>{x._id}</b><div>Risk: {x.riskLevel} • Conditions: {(x.profileSnapshot?.conditions||[]).join(', ')||'General wellness'}</div><div style={{fontSize:13,color:'#555'}}>Safety: {(x.safety?.warnings||[]).join(' ') || 'No warnings recorded.'}</div><button onClick={()=>review(x._id,'approved')} style={good}>Approve</button> <button onClick={()=>review(x._id,'rejected')} style={bad}>Reject</button></Item>)}</Panel>}
    {tab==='foods' && <Panel title={`Nutrition food records (${foods.length})`}><p style={note}>Only verified natural foods can enter production meal selection. Sponsored/product records are excluded.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:8,margin:'12px 0'}}>{Object.entries(foodForm).map(([k,v])=><input key={k} value={v} onChange={e=>setFoodForm(x=>({...x,[k]:e.target.value}))} placeholder={k} style={input}/>)}</div><button onClick={addFood} style={good}>Add pending food</button>{foods.length===0?<Empty text="No food records."/>:foods.slice(0,200).map(x=><Item key={x._id}><b>{x.name}</b><div>{x.foodType} • {x.active?'Active':'Inactive'} • {x.verification?.status||'unverified'} • {x.verification?.sourceName||'No source'}</div><button onClick={()=>verifyFood(x._id,'verified')} style={good}>Verify</button> <button onClick={()=>verifyFood(x._id,'rejected')} style={bad}>Reject</button> <button onClick={()=>editFood(x)} style={btn}>Edit calories</button> {x.active&&<button onClick={()=>deactivateFood(x)} style={bad}>Deactivate</button>}</Item>)}</Panel>}
    {tab==='memberships' && <Panel title={`Memberships (${memberships.length})`}>{memberships.length===0?<Empty text="No memberships."/>:memberships.map(m=><Item key={m._id}><b>{m.userId?.email || String(m.userId)}</b><div>{m.plan} • ₹{m.amount} • {m.status} • {m.expiresAt?new Date(m.expiresAt).toLocaleDateString():'—'}</div>{m.razorpayPaymentId && !['refunded','cancelled'].includes(m.status) && <button onClick={()=>refund(m)} style={bad}>Refund</button>}</Item>)}</Panel>}
    {tab==='promotions' && <Panel title={`Sponsored/product placements (${promotions.length})`}><p style={note}>Paid placement must be clearly labelled Sponsored and never affects nutrition, safety or professional review.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:8}}>{Object.entries(promotionForm).map(([k,v])=><input key={k} value={v} onChange={e=>setPromotionForm(x=>({...x,[k]:e.target.value}))} placeholder={k} type={k==='startAt'||k==='endAt'?'datetime-local':'text'} style={input}/>)}</div><button onClick={addPromotion} style={good}>Create sponsored placement</button>{promotions.length===0?<Empty text="No promotions."/>:promotions.map(x=><Item key={x._id}><b>{x.name}</b><div>{x.brandName||x.advertiserName||'Advertiser'} • {x.affiliate?.label||'Sponsored'} • {x.active?'Active':'Inactive'}</div><button onClick={()=>togglePromotion(x)} style={btn}>{x.active?'Deactivate':'Activate'}</button></Item>)}</Panel>}
    {tab==='report' && <Panel title="DietCare reports">{report?<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:10}}>{[['Memberships',report.memberships],['Gross revenue',`₹${report.membershipRevenue||0}`],['Refunded',`₹${report.refundedAmount||0}`],['Net revenue',`₹${report.netRevenue||0}`],['Verified reviewers',report.activeVerifiedReviewers],['Sponsored placements',report.activeSponsoredPlacements]].map(([k,v])=><div key={k} style={{padding:14,background:'#f8fafc',borderRadius:10}}><b>{k}</b><div style={{fontSize:20,marginTop:5}}>{v}</div></div>)}</div>:<Empty text="Report unavailable."/>}<pre style={{whiteSpace:'pre-wrap',fontSize:12,marginTop:15}}>{JSON.stringify({plans:report?.plans,complaints:report?.complaints,feedback:report?.feedback},null,2)}</pre></Panel>}
    {tab==='nutritionists' && <Panel title={`Nutritionist providers (${nutritionists.length})`}><p style={note}>Providers are not visible to patients until an admin verifies and activates them.</p>{nutritionists.length===0?<Empty text="No provider applications."/>:nutritionists.map(n=><Item key={n._id}><b>{n.name}</b><div>{n.professionalType} • {n.qualification} • ₹{n.consultationFee} • {n.verified?'Verified':'Pending'} • {n.active?'Active':'Inactive'}</div><button onClick={async()=>{await updateDietCareAdminNutritionist(n._id,{verified:!n.verified,active:!n.verified});await load()}} style={n.verified?bad:good}>{n.verified?'Unverify':'Verify & Activate'}</button></Item>)}</Panel>}
    {tab==='consultations' && <Panel title={`Paid nutrition consultations (${consultationBookings.length})`}>{consultationBookings.length===0?<Empty text="No consultation bookings."/>:consultationBookings.map(b=><Item key={b._id}><b>{b.nutritionistId?.name||'Provider'}</b><div>{new Date(b.appointmentDate).toLocaleString()} • ₹{b.fee} • {b.paymentStatus} • {b.status}</div></Item>)}</Panel>}
    {tab==='reviewers' && <Panel title={`Verified DietCare reviewers (${reviewers.length})`}><p style={note}>Only reviewers explicitly verified by an admin can approve health-condition plans. Existing HospitalHub users can be enrolled without changing their global role.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:8}}>{Object.entries(reviewerForm).map(([k,v])=>k!=='verified'&&<input key={k} value={v} onChange={e=>setReviewerForm(x=>({...x,[k]:e.target.value}))} placeholder={k} style={input}/>)}</div><label style={{display:'block',marginTop:8}}><input type="checkbox" checked={reviewerForm.verified} onChange={e=>setReviewerForm(x=>({...x,verified:e.target.checked}))}/> Verify reviewer now</label><button onClick={addReviewer} style={good}>Add / update reviewer</button>{reviewers.map(r=><Item key={r._id}><b>{r.userId?.name||r.userId?.email||r.userId}</b><div>{r.professionalType} • {r.qualification} • {r.verified?'Verified':'Not verified'} • {r.active?'Active':'Inactive'}</div><button onClick={()=>toggleReviewer(r)} style={btn}>{r.active?'Deactivate':'Activate'}</button></Item>)}</Panel>}
        {tab==='feedback' && <Panel title={`Open/reviewed feedback (${feedback.length})`}>{feedback.length===0?<Empty text="No unresolved feedback."/>:feedback.map(x=><Item key={x._id}><b>{x.category}</b><div>{x.comment}</div><small>Status: {x.status}</small><div><button onClick={()=>updateFeedback(x._id,'reviewed')} style={btn}>Mark reviewed</button> <button onClick={()=>updateFeedback(x._id,'resolved')} style={good}>Resolve</button></div></Item>)}</Panel>}
    {tab==='complaints' && <Panel title={`Open complaints (${complaints.length})`}>{complaints.length===0?<Empty text="No open complaints."/>:complaints.map(x=><Item key={x._id}><b>{x.subject}</b><div>{x.category} • {x.status}</div><p style={{whiteSpace:'pre-wrap'}}>{x.message}</p><button onClick={()=>updateComplaint(x._id,'in_review')} style={btn}>In review</button> <button onClick={()=>updateComplaint(x._id,'resolved')} style={good}>Resolve</button> <button onClick={()=>updateComplaint(x._id,'rejected')} style={bad}>Reject</button></Item>)}</Panel>}
  </div>;
};
const Panel=({title,children})=><section style={card}><h2>{title}</h2>{children}</section>;
const Item=({children})=><div style={{padding:'14px 0',borderTop:'1px solid #e5e7eb',lineHeight:1.55}}>{children}</div>;
const Empty=({text})=><p style={{color:'#64748b'}}>{text}</p>;
const input={display:'block',width:'100%',boxSizing:'border-box',padding:'9px 10px',border:'1px solid #d1d5db',borderRadius:8};
const note={fontSize:13,color:'#475569',background:'#f8fafc',padding:12,borderRadius:10};
const card={border:'1px solid #dbe3ea',borderRadius:16,padding:20,background:'#fff'};
const btn={border:'1px solid #0f766e',borderRadius:9,padding:'9px 13px',background:'#fff',color:'#0f766e',cursor:'pointer'};
const good={...btn,background:'#166534',borderColor:'#166534',color:'#fff',marginTop:8};
const bad={...btn,background:'#b91c1c',borderColor:'#b91c1c',color:'#fff',marginTop:8};
export default AdminDietCare;
