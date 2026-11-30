import React, { useEffect, useState } from 'react';
import { getDietCarePendingReviews, reviewDietCarePlan } from '../../services/api';

export default function DietCareReviewerDashboard() {
  const [plans, setPlans] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const load = async () => {
    setLoading(true);
    try { const r = await getDietCarePendingReviews(); setPlans(r.data?.data || []); }
    catch (e) { setMessage(e.response?.data?.message || 'Reviewer access or loading failed.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const decide = async (id, decision) => {
    const notes = window.prompt('Review notes:', decision === 'approved' ? 'Reviewed and approved.' : 'Reviewed and rejected.');
    if (notes === null) return;
    try { await reviewDietCarePlan(id, { decision, notes }); await load(); setMessage(`Plan ${decision}.`); }
    catch (e) { setMessage(e.response?.data?.message || 'Review action failed.'); }
  };
  return <div style={{maxWidth:1100,margin:'0 auto',padding:24,fontFamily:'Arial,sans-serif'}}>
    <div style={{background:'#0f766e',color:'#fff',padding:24,borderRadius:16}}><h1>DietCare Professional Review</h1><p>Review health-condition plans before they become available to patients.</p></div>
    {message && <p style={{padding:12,background:'#fff7ed',borderRadius:8}}>{message}</p>}
    <button onClick={load} disabled={loading} style={{margin:'16px 0',padding:'9px 14px'}}>{loading?'Loading…':'Refresh queue'}</button>
    {plans.length === 0 ? <p>No plans awaiting professional review.</p> : plans.map(p => <section key={p._id} style={{border:'1px solid #ddd',borderRadius:14,padding:18,marginBottom:14}}>
      <b>Plan {p._id}</b><div>Risk: {p.riskLevel}</div><div>Conditions: {(p.profileSnapshot?.conditions || []).join(', ') || 'General wellness'}</div>
      <div style={{marginTop:8}}>Safety warnings: {(p.safety?.warnings || []).join(' ') || 'None recorded.'}</div>
      <div style={{marginTop:12}}><button onClick={()=>decide(p._id,'approved')} style={{marginRight:8}}>Approve</button><button onClick={()=>decide(p._id,'rejected')}>Reject</button></div>
    </section>)}
  </div>;
}
