import React, { useEffect, useState, useCallback } from 'react';
import {
  getDietCarePendingReviews, reviewDietCarePlan,
  getDietCareAdminFoods, getDietCareAdminFeedback, updateDietCareAdminFeedback,
  getDietCareAdminComplaints, updateDietCareAdminComplaint,
  getDietCareAdminMemberships, refundDietCareAdminMembership,
  getDietCareCommissions, getDietCareSettlements, getDietCarePendingSettlements,
  runDietCarePayouts, approveDietCarePayout, rejectDietCarePayout,
  getDietCareAdminPromotions, verifyDietCareFood, updateDietCareAdminPromotion, createDietCareAdminFood, updateDietCareAdminFood, deactivateDietCareAdminFood, createDietCareAdminPromotion, getDietCareAdminReviewers, createDietCareAdminReviewer, updateDietCareAdminReviewer, getDietCareAdminReport, getDietCareAdminNutritionists, createDietCareAdminNutritionist, updateDietCareAdminNutritionist, getDietCareAdminConsultationBookings
} from '../../services/api';
import { 
  FaAppleAlt, FaCheckCircle, FaTimesCircle, FaSyncAlt, FaEye,
  FaFileExport, FaArrowLeft, FaMoneyBillWave, FaUsers, 
  FaClipboardList, FaLeaf, FaChartLine, FaExclamationTriangle,
  FaUserMd, FaUtensils,   FaWallet, FaFileInvoice, FaCheck, FaTimes, FaPlay, FaDownload
} from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const btn={border:'1px solid #0f766e',borderRadius:9,padding:'9px 13px',background:'#fff',color:'#0f766e',cursor:'pointer'};
const good={...btn,background:'#0f766e',color:'#fff'};
const bad={...btn,borderColor:'#ef4444',color:'#ef4444'};
const input={padding:'9px 11px',border:'1px solid #cbd5e1',borderRadius:9,width:'100%',boxSizing:'border-box'};
const note={fontSize:12,color:'#64748b'};

const Panel = ({title, children}) => (
  <section style={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:14,padding:18,marginBottom:16}}>
    <h3 style={{margin:'0 0 12px',fontSize:16}}>{title}</h3>
    {children}
  </section>
);
const Item = ({children}) => <div style={{padding:'10px 0',borderTop:'1px solid #f1f5f9',display:'flex',gap:10,flexWrap:'wrap',alignItems:'center',justifyContent:'space-between'}}>{children}</div>;
const Empty = ({text}) => <div style={{padding:20,textAlign:'center',color:'#64748b'}}>{text}</div>;

const AdminDietCare = () => {
  const [tab, setTab] = useState('review');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Data states
  const [plans, setPlans] = useState([]);
  const [foods, setFoods] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [report, setReport] = useState(null);
  const [nutritionists, setNutritionists] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [foodSearch, setFoodSearch] = useState('');
  const [foodFilter, setFoodFilter] = useState('all'); // all, verified, pending, rejected
  const [foodPage, setFoodPage] = useState(1);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState('all'); // all, active, expired, cancelled, refunded
  const [editingFood, setEditingFood] = useState(null);
  const [previewPlan, setPreviewPlan] = useState(null);
  const [previewDay, setPreviewDay] = useState(0);
  const [editForm, setEditForm] = useState({ calories: '', proteinG: '', carbsG: '', fatG: '', fiberG: '' });
  const [reviewerSearch, setReviewerSearch] = useState('');
  const [nutritionistSearch, setNutritionistSearch] = useState('');
  const [commissions, setCommissions] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [pendingSettlements, setPendingSettlements] = useState([]);
  const [financeLoading, setFinanceLoading] = useState(false);
  const [feedbackSearch, setFeedbackSearch] = useState('');
  const [complaintSearch, setComplaintSearch] = useState('');
  const [promoSearch, setPromoSearch] = useState('');
  const [consultSearch, setConsultSearch] = useState('');
  const FOODS_PER_PAGE = 20;

  const load = useCallback(async () => {
    setLoading(true); setMessage('');
    try {
      const [rPlans, rFoods, rFeedback, rComplaints, rMemberships, rPromotions, rReviewers, rReport, rNutritionists, rConsultations] = await Promise.all([
        getDietCarePendingReviews().catch(() => ({ data: { data: [] } })),
        getDietCareAdminFoods().catch(() => ({ data: { data: [] } })),
        getDietCareAdminFeedback().catch(() => ({ data: { data: [] } })),
        getDietCareAdminComplaints().catch(() => ({ data: { data: [] } })),
        getDietCareAdminMemberships().catch(() => ({ data: { data: [] } })),
        getDietCareAdminPromotions().catch(() => ({ data: { data: [] } })),
        getDietCareAdminReviewers().catch(() => ({ data: { data: [] } })),
        getDietCareAdminReport().catch(() => ({ data: { data: {} } })),
        getDietCareAdminNutritionists().catch(() => ({ data: { data: [] } })),
        getDietCareAdminConsultationBookings().catch(() => ({ data: { data: [] } }))
      ]);
      setPlans(rPlans.data?.data || []);
      setFoods(rFoods.data?.data || []);
      setFeedback(rFeedback.data?.data || []);
      setComplaints(rComplaints.data?.data || []);
      setMemberships(rMemberships.data?.data || []);
      setPromotions(rPromotions.data?.data || []);
      setReviewers(rReviewers.data?.data || []);
      setReport(rReport.data?.data || {});
      setNutritionists(rNutritionists.data?.data || []);
      setConsultations(rConsultations.data?.data || []);
      setLastUpdated(new Date());
    } catch (e) { 
      setMessage(e.response?.data?.message || 'Could not load DietCare admin data.'); 
    } finally { setLoading(false); }
  }, []);

  const loadFinanceData = useCallback(async () => {
    setFinanceLoading(true);
    try {
      const [commR, setR, pendR] = await Promise.all([
        getDietCareCommissions().catch(() => ({ data: { data: [] } })),
        getDietCareSettlements().catch(() => ({ data: { data: [] } })),
        getDietCarePendingSettlements().catch(() => ({ data: { data: [] } })),
      ]);
      setCommissions(commR.data?.data || []);
      setSettlements(setR.data?.data || []);
      setPendingSettlements(pendR.data?.data || []);
    } catch (e) {
      setMessage('Could not load finance data: ' + e.message);
    } finally {
      setFinanceLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (['commissions', 'settlements', 'tds'].includes(tab)) {
      loadFinanceData();
    }
  }, [tab, loadFinanceData]);

  const saveFoodEdit = async () => {
    if (!editingFood) return;
    try {
      await updateDietCareAdminFood(editingFood._id, {
        'nutrition.calories': Number(editForm.calories),
        'nutrition.proteinG': Number(editForm.proteinG),
        'nutrition.carbsG': Number(editForm.carbsG),
        'nutrition.fatG': Number(editForm.fatG),
        'nutrition.fiberG': Number(editForm.fiberG),
      });
      setEditingFood(null);
      setMessage('Food nutrition updated successfully.');
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || 'Failed to update food.');
    }
  };

  const reviewPlan = async (id, decision) => {
    try { await reviewDietCarePlan(id, { decision, notes: decision === 'approved' ? 'Reviewed by admin.' : 'Rejected.' }); await load(); setMessage(`Plan ${decision}.`); }
    catch (e) { setMessage(e.response?.data?.message || 'Review failed.'); }
  };
  const verifyFood = async (id, decision) => {
    try { await verifyDietCareFood(id, { decision, sourceName: 'ICMR-NIN 2024', sourceReference: 'Manual admin verify' }); await load(); } 
    catch (e) { setMessage(e.response?.data?.message || 'Food verification failed.'); }
  };
  const refund = async (m) => {
    const reason = window.prompt('Refund reason:', 'DietCare membership refund');
    if (reason === null) return;
    try { await refundDietCareAdminMembership(m._id, { reason: reason || 'Admin refund' }); await load(); setMessage('Refund submitted to Razorpay.'); } 
    catch (e) { setMessage(e.response?.data?.message || 'Refund failed.'); }
  };

  const handleExport = () => {
    const csv = [
      'DietCare Export',
      `Generated: ${new Date().toISOString()}`,
      '',
      'Stats,',
      `Pending Plans,${plans.length}`,
      `Total Foods,${foods.length}`,
      `Revenue,${report?.membershipRevenue || 0}`
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `dietcare-report.csv`; a.click();
  };

  const tabStyle = (isActive) => ({
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 16px', borderRadius: 8, border: 'none',
    background: isActive ? '#0f766e' : 'transparent',
    color: isActive ? '#fff' : '#475569',
    fontWeight: isActive ? 700 : 500, fontSize: 13, cursor: 'pointer',
    whiteSpace: 'nowrap', transition: 'all 0.2s'
  });

  const cardStyle = { background: '#fff', padding: '20px', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', flex: 1, minWidth: 180 };
  const kpiIcon = { width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 };

  const chartData = [
    { name: 'Mon', revenue: report?.membershipRevenue ? report.membershipRevenue / 7 : 0 },
    { name: 'Tue', revenue: report?.membershipRevenue ? report.membershipRevenue / 7 : 0 },
    { name: 'Wed', revenue: report?.membershipRevenue ? report.membershipRevenue / 7 : 0 },
    { name: 'Thu', revenue: report?.membershipRevenue ? report.membershipRevenue / 7 : 0 },
    { name: 'Fri', revenue: report?.membershipRevenue ? report.membershipRevenue / 7 : 0 },
    { name: 'Sat', revenue: report?.membershipRevenue ? report.membershipRevenue / 7 : 0 },
    { name: 'Sun', revenue: report?.membershipRevenue ? report.membershipRevenue / 7 : 0 },
  ];

// --- FINANCIAL CALCULATIONS ---
  const activeMembers = memberships.filter(m => m.status === 'active').length;
  const totalRevenue = memberships.reduce((sum, m) => sum + (m.amount || 0), 0);
  const refundedMemberships = memberships.filter(m => ['refunded', 'cancelled'].includes(m.status));
  const totalRefunds = refundedMemberships.reduce((sum, m) => sum + (m.refundAmount || m.amount || 0), 0);
  const netRevenue = totalRevenue - totalRefunds;
  const failedPayments = memberships.filter(m => m.status === 'failed' || m.paymentStatus === 'failed').length;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      
      {/* HEADER */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)', padding: '1.25rem 2rem', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <FaAppleAlt size={24} color="#34d399" />
            <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>DietCare Control Center</h1>
          </div>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>Review safety workflows, verify nutrition data, manage memberships.</p>
          <p style={{ margin: '4px 0 0', fontSize: 11, opacity: 0.6 }}>Last updated: {lastUpdated.toLocaleTimeString()} • Auto-refresh ON</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={handleExport} style={{ padding: '8px 16px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><FaFileExport /> Export</button>
          <button onClick={load} style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><FaSyncAlt /> Refresh</button>
          <button onClick={() => window.history.back()} style={{ padding: '8px 16px', background: '#475569', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><FaArrowLeft /> Back</button>
        </div>
      </div>

      {/* TABS */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0.5rem 2rem', display: 'flex', gap: 4, overflowX: 'auto' }}>
        {[
          { id: 'review', label: 'Professional Review', icon: FaCheckCircle },
          { id: 'commissions', label: 'Commissions', icon: FaMoneyBillWave },
          { id: 'settlements', label: 'Settlements', icon: FaWallet },
          { id: 'tds', label: 'TDS Report', icon: FaFileInvoice },
          { id: 'foods', label: 'Food Verification', icon: FaLeaf },
          { id: 'memberships', label: 'Memberships & Refunds', icon: FaMoneyBillWave },
          { id: 'promotions', label: 'Sponsored Promotions', icon: FaChartLine },
          { id: 'feedback', label: 'Feedback', icon: FaUsers },
          { id: 'complaints', label: 'Complaints', icon: FaExclamationTriangle },
          { id: 'report', label: 'Reports', icon: FaClipboardList },
          { id: 'reviewers', label: 'Reviewers', icon: FaUserMd },
          { id: 'nutritionists', label: 'Nutritionists', icon: FaUserMd },
          { id: 'consultations', label: 'Consultations', icon: FaUtensils },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={tabStyle(tab === t.id)}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* KPI DASHBOARD */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '1.5rem 2rem 0' }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
          <div style={cardStyle}><div style={{ ...kpiIcon, background: '#fef3c7', color: '#d97706' }}><FaClipboardList size={18} /></div><div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Pending Review</div><div style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>{plans.length}</div></div>
          <div style={cardStyle}><div style={{ ...kpiIcon, background: '#dcfce7', color: '#16a34a' }}><FaCheckCircle size={18} /></div><div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Approved Plans</div><div style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>{report?.plans?.find(p=>p._id==='active')?.count || 0}</div></div>
          <div style={cardStyle}><div style={{ ...kpiIcon, background: '#fee2e2', color: '#dc2626' }}><FaTimesCircle size={18} /></div><div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Rejected Plans</div><div style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>{report?.plans?.find(p=>p._id==='rejected')?.count || 0}</div></div>
          <div style={cardStyle}><div style={{ ...kpiIcon, background: '#e0f2fe', color: '#0284c7' }}><FaLeaf size={18} /></div><div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Foods Verified</div><div style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>{foods.filter(f => f.verification?.status === 'verified').length}</div></div>
          <div style={cardStyle}><div style={{ ...kpiIcon, background: '#f3e8ff', color: '#7c3aed' }}><FaMoneyBillWave size={18} /></div><div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Net Revenue</div><div style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>₹{report?.netRevenue || 0}</div></div>
        </div>

        {message && <div style={{ padding: 12, background: '#fef3c7', color: '#b45309', borderRadius: 8, marginBottom: 20, fontWeight: 600, fontSize: 14 }}>{message}</div>}
        
        {loading && <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>Loading data...</div>}

        {/* TAB CONTENT */}
        <div style={{ paddingBottom: 40 }}>
          {!loading && tab === 'review' && (
            <div style={{ display: 'grid', gap: 16 }}>
              {plans.length === 0 ? <Empty text="No plans awaiting review." /> : plans.map(p => (
                <div key={p._id} style={{ background: '#fff', borderRadius: 12, padding: 20, borderLeft: '4px solid #f59e0b', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>Plan ID: {p._id}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, background: '#fee2e2', color: '#dc2626', padding: '2px 8px', borderRadius: 20 }}>RISK: {p.riskLevel?.toUpperCase()}</span>
                      </div>
                      <div style={{ fontSize: 13, color: '#475569', marginBottom: 4 }}>Conditions: {(p.profileSnapshot?.conditions || []).join(', ') || 'None'}</div>
                      <div style={{ fontSize: 12, color: '#64748b', fontStyle: 'italic' }}>Safety: {p.safety?.warnings?.[0] || 'Standard review required.'}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                              <button onClick={() => { setPreviewPlan(p); setPreviewDay(0); }} style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><FaEye /> Preview</button>
        <button onClick={() => reviewPlan(p._id, 'approved')} style={{ padding: '8px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><FaCheckCircle /> Approve</button>
        <button onClick={() => reviewPlan(p._id, 'rejected')} style={{ padding: '8px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><FaTimesCircle /> Reject</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

                    {!loading && tab === 'foods' && (() => {
            // Filter foods based on search and status
            const filtered = foods.filter(f => {
              const matchesSearch = f.name.toLowerCase().includes(foodSearch.toLowerCase());
              const status = f.verification?.status || 'pending';
              const matchesFilter = foodFilter === 'all' || status === foodFilter;
              return matchesSearch && matchesFilter;
            });
            
            // Pagination
            const totalPages = Math.ceil(filtered.length / FOODS_PER_PAGE);
            const paginated = filtered.slice((foodPage - 1) * FOODS_PER_PAGE, foodPage * FOODS_PER_PAGE);

            return (
              <Panel title={`Nutrition Food Records (${filtered.length} found)`}>
                {/* Search and Filters */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    placeholder="Search foods..." 
                    value={foodSearch}
                    onChange={(e) => { setFoodSearch(e.target.value); setFoodPage(1); }}
                    style={{ ...input, flex: 1, minWidth: 200 }}
                  />
                  <select 
                    value={foodFilter} 
                    onChange={(e) => { setFoodFilter(e.target.value); setFoodPage(1); }}
                    style={{ ...input, width: 180 }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="verified">Verified</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                {/* Table */}
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>Food Name</th>
                        <th style={{ padding: '10px 8px' }}>Calories</th>
                        <th style={{ padding: '10px 8px' }}>Protein</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.length === 0 ? (
                        <tr><td colSpan="5" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No foods match your search.</td></tr>
                      ) : paginated.map(x => {
                        const status = x.verification?.status || 'unverified';
                        return (
                          <tr key={x._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px 8px' }}>
                              <div style={{ fontWeight: 600, color: '#1e293b' }}>{x.name}</div>
                              <div style={{ fontSize: 11, color: '#64748b' }}>{x.category} • {x.servingSize}</div>
                            </td>
                            <td style={{ padding: '10px 8px' }}>{x.nutrition?.calories} kcal</td>
                            <td style={{ padding: '10px 8px' }}>{x.nutrition?.proteinG}g</td>
                            <td style={{ padding: '10px 8px' }}>
                              <span style={{
                                padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700,
                                background: status === 'verified' ? '#dcfce7' : status === 'rejected' ? '#fee2e2' : '#fef3c7',
                                color: status === 'verified' ? '#16a34a' : status === 'rejected' ? '#dc2626' : '#d97706'
                              }}>
                                {status.toUpperCase()}
                              </span>
                            </td>
                            <td style={{ padding: '10px 8px', textAlign: 'right' }}>
  <button 
    onClick={() => { 
      setEditingFood(x); 
      setEditForm({ 
        calories: x.nutrition?.calories || '', 
        proteinG: x.nutrition?.proteinG || '', 
        carbsG: x.nutrition?.carbsG || '', 
        fatG: x.nutrition?.fatG || '', 
        fiberG: x.nutrition?.fiberG || '' 
      }); 
    }} 
    style={{ ...btn, padding: '4px 8px', fontSize: 11, marginRight: 4, background: '#f1f5f9', color: '#1e293b' }}
  >
    Edit
  </button>
  <button onClick={() => verifyFood(x._id, 'verified')} style={{ ...good, padding: '4px 8px', fontSize: 11, marginRight: 4 }}>Verify</button>
  <button onClick={() => verifyFood(x._id, 'rejected')} style={{ ...bad, padding: '4px 8px', fontSize: 11 }}>Reject</button>
</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                    <span style={{ fontSize: 12, color: '#64748b' }}>Showing page {foodPage} of {totalPages}</span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => setFoodPage(p => Math.max(1, p - 1))} disabled={foodPage === 1} style={{ ...btn, padding: '4px 12px', fontSize: 12 }}>Previous</button>
                      <button onClick={() => setFoodPage(p => Math.min(totalPages, p + 1))} disabled={foodPage === totalPages} style={{ ...btn, padding: '4px 12px', fontSize: 12 }}>Next</button>
                    </div>
                  </div>
                )}
              </Panel>
            );
          })()}

                              {!loading && tab === 'memberships' && (() => {
            const filtered = memberships.filter(m => {
              const userStr = `${m.userId?.name || ''} ${m.userId?.email || ''}`.toLowerCase();
              const matchesSearch = userStr.includes(memberSearch.toLowerCase());
              const matchesFilter = memberFilter === 'all' || m.status === memberFilter;
              return matchesSearch && matchesFilter;
            });

            return (
              <div>
                {/* FINANCIAL KPI CARDS */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                  <div style={{ ...cardStyle, borderLeft: '4px solid #10b981' }}>
                    <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Total Revenue</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#10b981' }}>₹{totalRevenue.toLocaleString()}</div>
                  </div>
                  <div style={{ ...cardStyle, borderLeft: '4px solid #ef4444' }}>
                    <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Total Refunded</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#ef4444' }}>₹{totalRefunds.toLocaleString()}</div>
                  </div>
                  <div style={{ ...cardStyle, borderLeft: '4px solid #3b82f6' }}>
                    <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Net Revenue</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#3b82f6' }}>₹{netRevenue.toLocaleString()}</div>
                  </div>
                  <div style={{ ...cardStyle, borderLeft: '4px solid #f59e0b' }}>
                    <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Active Members</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#f59e0b' }}>{activeMembers}</div>
                  </div>
                </div>

                <Panel title={`Transactions & Memberships (${filtered.length} found)`}>
                  {/* Search and Filters */}
                  <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                    <input 
                      type="text" 
                      placeholder="Search by user name or email..." 
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      style={{ ...input, flex: 1, minWidth: 200 }}
                    />
                    <select 
                      value={memberFilter} 
                      onChange={(e) => setMemberFilter(e.target.value)}
                      style={{ ...input, width: 180 }}
                    >
                      <option value="all">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="expired">Expired</option>
                      <option value="refunded">Refunded</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="failed">Failed Payments ({failedPayments})</option>
                    </select>
                  </div>

                  {/* Table */}
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                          <th style={{ padding: '10px 8px' }}>User</th>
                          <th style={{ padding: '10px 8px' }}>Plan</th>
                          <th style={{ padding: '10px 8px' }}>Amount</th>
                          <th style={{ padding: '10px 8px' }}>Refund</th>
                          <th style={{ padding: '10px 8px' }}>Status</th>
                          <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.length === 0 ? (
                          <tr><td colSpan="6" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No transactions match your search.</td></tr>
                        ) : filtered.map(m => (
                          <tr key={m._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px 8px' }}>
                              <div style={{ fontWeight: 600, color: '#1e293b' }}>{m.userId?.name || 'Unknown User'}</div>
                              <div style={{ fontSize: 11, color: '#64748b' }}>{m.userId?.email || 'No email'}</div>
                            </td>
                            <td style={{ padding: '10px 8px', textTransform: 'capitalize' }}>{m.plan}</td>
                            <td style={{ padding: '10px 8px', fontWeight: 600, color: '#10b981' }}>+₹{m.amount}</td>
                            <td style={{ padding: '10px 8px', color: m.refundAmount ? '#ef4444' : '#94a3b8' }}>
                              {m.refundAmount ? `-₹${m.refundAmount}` : '—'}
                            </td>
                              <td style={{ padding: '10px 8px' }}>
                              <span style={{
  padding: '4px 10px',
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 700,
  display: 'inline-block',
  backgroundColor: m.status === 'active' ? '#dcfce7' : m.status === 'trial' ? '#dbeafe' : m.status === 'expired' ? '#fef3c7' : m.status === 'refunded' ? '#fee2e2' : m.status === 'cancelled' ? '#fee2e2' : '#f1f5f9',
  color: m.status === 'active' ? '#15803d' : m.status === 'trial' ? '#1d4ed8' : m.status === 'expired' ? '#92400e' : m.status === 'refunded' ? '#b91c1c' : m.status === 'cancelled' ? '#b91c1c' : '#475569',
  border: '1px solid ' + (m.status === 'active' ? '#86efac' : m.status === 'trial' ? '#93c5fd' : m.status === 'expired' ? '#fcd34d' : m.status === 'refunded' ? '#fca5a5' : m.status === 'cancelled' ? '#fca5a5' : '#cbd5e1')
}}>
  {m.status.toUpperCase()}
</span>
                            </td>
                            <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                              {m.status === 'active' ? (
                                <button onClick={() => refund(m)} style={{ ...bad, padding: '4px 10px', fontSize: 11 }}>
                                  Process Refund
                                </button>
                              ) : (
                                <span style={{ fontSize: 11, color: '#94a3b8' }}>—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            );
          })()}

          {/* COMMISSIONS TAB */}
          {!loading && tab === 'commissions' && (
            <Panel title={`Platform Commissions (${commissions.length} records)`}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <button onClick={loadFinanceData} disabled={financeLoading} style={{ ...btn, padding: '8px 16px' }}>
                  {financeLoading ? 'Loading...' : 'Refresh'}
                </button>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '10px 8px' }}>Payout ID</th>
                      <th style={{ padding: '10px 8px' }}>Nutritionist</th>
                      <th style={{ padding: '10px 8px' }}>Consultations</th>
                      <th style={{ padding: '10px 8px' }}>Gross Amount</th>
                      <th style={{ padding: '10px 8px' }}>Commission</th>
                      <th style={{ padding: '10px 8px' }}>TDS</th>
                      <th style={{ padding: '10px 8px' }}>Net</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commissions.length === 0 ? (
                      <tr><td colSpan="8" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No commissions yet. Run the payout engine from Settlements tab.</td></tr>
                    ) : commissions.map(c => (
                      <tr key={c._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 8px', fontSize: 11, color: '#64748b' }}>{c.payoutId}</td>
                        <td style={{ padding: '10px 8px', fontWeight: 600 }}>{c.providerName || 'Unknown'}</td>
                        <td style={{ padding: '10px 8px' }}>{c.bookingCount || 0}</td>
                        <td style={{ padding: '10px 8px' }}>₹{c.amount || 0}</td>
                        <td style={{ padding: '10px 8px', color: '#7c3aed' }}>₹{c.commissionDeducted || 0}</td>
                        <td style={{ padding: '10px 8px', color: '#d97706' }}>₹{c.tdsDeducted || 0}</td>
                        <td style={{ padding: '10px 8px', color: '#16a34a', fontWeight: 600 }}>₹{c.netAmount || 0}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, background: c.status === 'paid' ? '#dcfce7' : c.status === 'approved' ? '#dbeafe' : '#fef3c7', color: c.status === 'paid' ? '#16a34a' : c.status === 'approved' ? '#2563eb' : '#d97706' }}>
                            {c.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {/* SETTLEMENTS TAB */}
          {!loading && tab === 'settlements' && (
            <div>
              <div style={{ ...cardStyle, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>Pending Settlements</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#f59e0b' }}>{pendingSettlements.length}</div>
                </div>
                <button onClick={async () => { await runDietCarePayouts(); await loadFinanceData(); }} disabled={financeLoading} style={{ ...good, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FaPlay size={12} /> {financeLoading ? 'Running...' : 'Run Payout Engine'}
                </button>
              </div>
              <Panel title={`All Settlements (${settlements.length})`}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>Payout ID</th>
                        <th style={{ padding: '10px 8px' }}>Nutritionist</th>
                        <th style={{ padding: '10px 8px' }}>City</th>
                        <th style={{ padding: '10px 8px' }}>Amount</th>
                        <th style={{ padding: '10px 8px' }}>TDS</th>
                        <th style={{ padding: '10px 8px' }}>Net</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {settlements.length === 0 ? (
                        <tr><td colSpan="8" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No settlements yet.</td></tr>
                      ) : settlements.map(s => (
                        <tr key={s._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px', fontSize: 11, color: '#64748b' }}>{s.payoutId}</td>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>{s.providerName || 'Unknown'}</td>
                          <td style={{ padding: '10px 8px' }}>{s.providerCity || 'Unknown'}</td>
                          <td style={{ padding: '10px 8px' }}>₹{s.amount || 0}</td>
                          <td style={{ padding: '10px 8px', color: '#d97706' }}>₹{s.tdsDeducted || 0}</td>
                          <td style={{ padding: '10px 8px', color: '#16a34a', fontWeight: 600 }}>₹{s.netAmount || 0}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, background: s.status === 'paid' ? '#dcfce7' : s.status === 'approved' ? '#dbeafe' : '#fef3c7', color: s.status === 'paid' ? '#16a34a' : s.status === 'approved' ? '#2563eb' : '#d97706' }}>
                              {s.status.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                            {s.status === 'pending' || s.status === 'requested' ? (
                              <>
                                <button onClick={async () => { await approveDietCarePayout(s.payoutId, { note: 'Approved by admin' }); await loadFinanceData(); }} style={{ ...good, padding: '4px 8px', fontSize: 11, marginRight: 4 }}>Approve</button>
                                <button onClick={async () => { const reason = prompt('Rejection reason:'); if (reason) { await rejectDietCarePayout(s.payoutId, { reason }); await loadFinanceData(); } }} style={{ ...bad, padding: '4px 8px', fontSize: 11 }}>Reject</button>
                              </>
                            ) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* TDS REPORT TAB */}
          {!loading && tab === 'tds' && (() => {
            const tdsTotal = settlements.reduce((s, x) => s + (x.tdsDeducted || 0), 0);
            const netTotal = settlements.reduce((s, x) => s + (x.netAmount || 0), 0);
            const grossTotal = settlements.reduce((s, x) => s + (x.amount || 0), 0);
            return (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                  <div style={{ ...cardStyle, borderLeft: '4px solid #3b82f6' }}><div style={{ fontSize: 13, color: '#64748b' }}>Gross Payouts</div><div style={{ fontSize: 24, fontWeight: 800, color: '#3b82f6' }}>₹{grossTotal.toLocaleString()}</div></div>
                  <div style={{ ...cardStyle, borderLeft: '4px solid #d97706' }}><div style={{ fontSize: 13, color: '#64748b' }}>Total TDS Deducted</div><div style={{ fontSize: 24, fontWeight: 800, color: '#d97706' }}>₹{tdsTotal.toLocaleString()}</div></div>
                  <div style={{ ...cardStyle, borderLeft: '4px solid #16a34a' }}><div style={{ fontSize: 13, color: '#64748b' }}>Net Payable</div><div style={{ fontSize: 24, fontWeight: 800, color: '#16a34a' }}>₹{netTotal.toLocaleString()}</div></div>
                </div>
                <Panel title={`TDS Report — ${new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}`}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                          <th style={{ padding: '10px 8px' }}>Payout ID</th>
                          <th style={{ padding: '10px 8px' }}>Nutritionist</th>
                          <th style={{ padding: '10px 8px' }}>TDS Section</th>
                          <th style={{ padding: '10px 8px' }}>Gross</th>
                          <th style={{ padding: '10px 8px' }}>TDS</th>
                          <th style={{ padding: '10px 8px' }}>Net Paid</th>
                          <th style={{ padding: '10px 8px' }}>Paid At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {settlements.filter(s => s.status === 'paid').length === 0 ? (
                          <tr><td colSpan="7" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No paid settlements yet. Approve payouts from Settlements tab.</td></tr>
                        ) : settlements.filter(s => s.status === 'paid').map(s => (
                          <tr key={s._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px 8px', fontSize: 11, color: '#64748b' }}>{s.payoutId}</td>
                            <td style={{ padding: '10px 8px', fontWeight: 600 }}>{s.providerName}</td>
                            <td style={{ padding: '10px 8px' }}>{s.tdsSection || '194J'}</td>
                            <td style={{ padding: '10px 8px' }}>₹{s.amount}</td>
                            <td style={{ padding: '10px 8px', color: '#d97706' }}>₹{s.tdsDeducted}</td>
                            <td style={{ padding: '10px 8px', color: '#16a34a', fontWeight: 600 }}>₹{s.netAmount}</td>
                            <td style={{ padding: '10px 8px' }}>{s.paidAt ? new Date(s.paidAt).toLocaleDateString('en-IN') : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            );
          })()}

          {!loading && tab === 'report' && (
            <div style={{ background: '#fff', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: '#1e293b' }}>📈 Membership Revenue (Last 7 Days)</h3>
              <div style={{ height: 260, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="revenue" fill="#0f766e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', gap: 20, marginTop: 20, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, background: '#f8fafc', padding: 16, borderRadius: 8 }}><div style={{fontSize:12, color:'#64748b'}}>Total Memberships</div><div style={{fontSize:20, fontWeight:700}}>{report?.memberships || 0}</div></div>
                <div style={{ flex: 1, background: '#f8fafc', padding: 16, borderRadius: 8 }}><div style={{fontSize:12, color:'#64748b'}}>Refunded Amount</div><div style={{fontSize:20, fontWeight:700}}>₹{report?.refundedAmount || 0}</div></div>
                <div style={{ flex: 1, background: '#f8fafc', padding: 16, borderRadius: 8 }}><div style={{fontSize:12, color:'#64748b'}}>Net Revenue</div><div style={{fontSize:20, fontWeight:700}}>₹{report?.netRevenue || 0}</div></div>
              </div>
            </div>
          )}
          
                             {/* PROMOTIONS TAB */}
                    {!loading && tab === 'promotions' && (() => {
            const filtered = promotions.filter(p => {
              const searchStr = `${p.name || ''} ${p.brandName || ''} ${p.advertiserName || ''} ${p.affiliate?.sponsorName || ''} ${p.adCategory || ''}`.toLowerCase();
              return searchStr.includes(promoSearch.toLowerCase());
            });
            return (
              <Panel title={`Sponsored Promotions (${filtered.length} found)`}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    placeholder="Search promotions by product, brand, or sponsor..." 
                    value={promoSearch}
                    onChange={(e) => setPromoSearch(e.target.value)}
                    style={{ ...input, flex: 1, minWidth: 200 }}
                  />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>Product</th>
                        <th style={{ padding: '10px 8px' }}>Brand</th>
                        <th style={{ padding: '10px 8px' }}>Sponsor</th>
                        <th style={{ padding: '10px 8px' }}>Category</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan="6" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No promotions match your search.</td></tr>
                      ) : filtered.map(p => (
                        <tr key={p._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600, color: '#1e293b' }}>{p.name}</div>
                            {p.productUrl && (
                              <a href={p.productUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: '#2563eb', textDecoration: 'none' }}>
                                View product →
                              </a>
                            )}
                          </td>
                          <td style={{ padding: '10px 8px' }}>{p.brandName || '—'}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600 }}>{p.affiliate?.sponsorName || p.advertiserName || '—'}</div>
                            {p.affiliate?.campaignId && (
                              <div style={{ fontSize: 11, color: '#64748b' }}>Campaign: {p.affiliate.campaignId}</div>
                            )}
                          </td>
                          <td style={{ padding: '10px 8px', textTransform: 'capitalize' }}>{p.adCategory || 'other'}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{
                              padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700,
                              background: p.active ? '#dcfce7' : '#fee2e2',
                              color: p.active ? '#16a34a' : '#dc2626'
                            }}>
                              {p.active ? 'ACTIVE' : 'INACTIVE'}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                            <button 
                              onClick={() => updateDietCareAdminPromotion(p._id, { active: !p.active }).then(load)} 
                              style={p.active ? { ...bad, padding: '4px 10px', fontSize: 11 } : { ...good, padding: '4px 10px', fontSize: 11 }}
                            >
                              {p.active ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            );
          })()}

                    {/* FEEDBACK TAB */}
                    {!loading && tab === 'feedback' && (() => {
            const filtered = feedback.filter(f => {
              const searchStr = `${f.category || ''} ${f.comment || ''} ${f.userId?.name || ''} ${f.userId?.email || ''}`.toLowerCase();
              return searchStr.includes(feedbackSearch.toLowerCase());
            });
            return (
              <Panel title={`Patient Feedback (${filtered.length} found)`}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    placeholder="Search feedback by category, comment, or user..." 
                    value={feedbackSearch}
                    onChange={(e) => setFeedbackSearch(e.target.value)}
                    style={{ ...input, flex: 1, minWidth: 200 }}
                  />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>User</th>
                        <th style={{ padding: '10px 8px' }}>Category</th>
                        <th style={{ padding: '10px 8px' }}>Rating</th>
                        <th style={{ padding: '10px 8px' }}>Comment</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan="6" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No feedback matches your search.</td></tr>
                      ) : filtered.map(f => (
                        <tr key={f._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600, color: '#1e293b' }}>{f.userId?.name || 'Unknown'}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{f.userId?.email || '—'}</div>
                          </td>
                          <td style={{ padding: '10px 8px', textTransform: 'capitalize' }}>{f.category || 'other'}</td>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>{f.rating}★</td>
                          <td style={{ padding: '10px 8px', maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {f.comment || '—'}
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{
                              padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700,
                              background: f.status === 'resolved' ? '#dcfce7' : f.status === 'reviewed' ? '#dbeafe' : '#fef3c7',
                              color: f.status === 'resolved' ? '#16a34a' : f.status === 'reviewed' ? '#2563eb' : '#d97706'
                            }}>
                              {(f.status || 'open').toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                            {f.status !== 'resolved' ? (
                              <button 
                                onClick={() => updateDietCareAdminFeedback(f._id, { status: 'resolved' }).then(load)} 
                                style={{ ...good, padding: '4px 10px', fontSize: 11 }}
                              >
                                Mark Resolved
                              </button>
                            ) : (
                              <span style={{ fontSize: 11, color: '#64748b' }}>Resolved</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            );
          })()}

                    {/* COMPLAINTS TAB */}
                    {!loading && tab === 'complaints' && (() => {
            const filtered = complaints.filter(c => {
              const searchStr = `${c.subject || ''} ${c.message || ''} ${c.category || ''} ${c.userId?.name || ''} ${c.userId?.email || ''}`.toLowerCase();
              return searchStr.includes(complaintSearch.toLowerCase());
            });
            return (
              <Panel title={`Patient Complaints (${filtered.length} found)`}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    placeholder="Search complaints by subject, message, or user..." 
                    value={complaintSearch}
                    onChange={(e) => setComplaintSearch(e.target.value)}
                    style={{ ...input, flex: 1, minWidth: 200 }}
                  />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>User</th>
                        <th style={{ padding: '10px 8px' }}>Subject</th>
                        <th style={{ padding: '10px 8px' }}>Category</th>
                        <th style={{ padding: '10px 8px' }}>Date</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan="6" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No complaints match your search.</td></tr>
                      ) : filtered.map(c => (
                        <tr key={c._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600, color: '#1e293b' }}>{c.userId?.name || 'Unknown'}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{c.userId?.email || '—'}</div>
                          </td>
                          <td style={{ padding: '10px 8px', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>
                            {c.subject}
                          </td>
                          <td style={{ padding: '10px 8px', textTransform: 'capitalize' }}>{c.category || 'other'}</td>
                          <td style={{ padding: '10px 8px' }}>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{
                              padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700,
                              background: c.status === 'resolved' ? '#dcfce7' : c.status === 'in_review' ? '#dbeafe' : c.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                              color: c.status === 'resolved' ? '#16a34a' : c.status === 'in_review' ? '#2563eb' : c.status === 'rejected' ? '#dc2626' : '#d97706'
                            }}>
                              {(c.status || 'open').toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                            {c.status !== 'resolved' ? (
                              <button 
                                onClick={() => updateDietCareAdminComplaint(c._id, { status: 'resolved', adminResponse: 'Resolved by admin.' }).then(load)} 
                                style={{ ...good, padding: '4px 10px', fontSize: 11 }}
                              >
                                Resolve
                              </button>
                            ) : (
                              <span style={{ fontSize: 11, color: '#64748b' }}>Resolved</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            );
          })()}

                    {/* REVIEWERS TAB */}
          {!loading && tab === 'reviewers' && (() => {
            const filtered = reviewers.filter(r => {
              const searchStr = `${r.userId?.name || ''} ${r.userId?.email || ''} ${r.qualification || ''}`.toLowerCase();
              return searchStr.includes(reviewerSearch.toLowerCase());
            });

            return (
              <Panel title={`DietCare Reviewers (${filtered.length} found)`}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <input type="text" placeholder="Search reviewers by name, email or qualification..." value={reviewerSearch} onChange={(e) => setReviewerSearch(e.target.value)} style={{ ...input, flex: 1, minWidth: 200 }} />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>Reviewer</th>
                        <th style={{ padding: '10px 8px' }}>Qualification</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan="4" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No reviewers found.</td></tr>
                      ) : filtered.map(r => (
                        <tr key={r._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600, color: '#1e293b' }}>{r.userId?.name || 'Unknown'}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{r.userId?.email || 'No email'}</div>
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <div>{r.professionalType}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{r.qualification}</div>
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, background: r.verified ? '#dcfce7' : '#fef3c7', color: r.verified ? '#16a34a' : '#d97706' }}>
                              {r.verified ? 'VERIFIED' : 'PENDING'}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                            <button onClick={() => updateDietCareAdminReviewer(r._id, { active: !r.active }).then(load)} style={r.active ? bad : good}>
                              {r.active ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            );
          })()}

                    {/* NUTRITIONISTS TAB */}
          {!loading && tab === 'nutritionists' && (() => {
            const filtered = nutritionists.filter(n => {
              const searchStr = `${n.name || ''} ${n.qualification || ''} ${n.professionalType || ''}`.toLowerCase();
              return searchStr.includes(nutritionistSearch.toLowerCase());
            });

            return (
              <Panel title={`Nutritionist Providers (${filtered.length} found)`}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <input type="text" placeholder="Search nutritionists by name or qualification..." value={nutritionistSearch} onChange={(e) => setNutritionistSearch(e.target.value)} style={{ ...input, flex: 1, minWidth: 200 }} />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>Provider</th>
                        <th style={{ padding: '10px 8px' }}>Details</th>
                        <th style={{ padding: '10px 8px' }}>Fee</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan="5" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No nutritionists found.</td></tr>
                      ) : filtered.map(n => (
                        <tr key={n._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600, color: '#1e293b' }}>{n.name}</div>
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <div>{n.professionalType}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{n.qualification}</div>
                          </td>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>₹{n.consultationFee}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, background: n.verified ? '#dcfce7' : '#fef3c7', color: n.verified ? '#16a34a' : '#d97706' }}>
                              {n.verified ? 'VERIFIED' : 'PENDING'}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                            <button onClick={() => updateDietCareAdminNutritionist(n._id, { verified: !n.verified, active: !n.verified }).then(load)} style={n.verified ? bad : good}>
                              {n.verified ? 'Unverify' : 'Verify & Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            );
          })()}

                    {/* CONSULTATIONS TAB */}
                    {!loading && tab === 'consultations' && (() => {
            const filtered = consultations.filter(c => {
              const searchStr = `${c._id || ''} ${c.status || ''} ${c.patientName || ''} ${c.patientEmail || ''}`.toLowerCase();
              return searchStr.includes(consultSearch.toLowerCase());
            });
            return (
              <Panel title={`Consultation Bookings (${filtered.length} found)`}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    placeholder="Search by patient name, email, or booking ID..." 
                    value={consultSearch}
                    onChange={(e) => setConsultSearch(e.target.value)}
                    style={{ ...input, flex: 1, minWidth: 200 }}
                  />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px 8px' }}>Patient</th>
                        <th style={{ padding: '10px 8px' }}>Nutritionist</th>
                        <th style={{ padding: '10px 8px' }}>Date</th>
                        <th style={{ padding: '10px 8px' }}>Fee</th>
                        <th style={{ padding: '10px 8px' }}>Payment</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan="6" style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No consultations match your search.</td></tr>
                      ) : filtered.map(c => (
                        <tr key={c._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600, color: '#1e293b' }}>{c.patientName || 'Unknown'}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{c.patientEmail || c.patientPhone || '—'}</div>
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            {c.nutritionistId?.name || 'Unknown'}
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <div>{new Date(c.appointmentDate).toLocaleDateString('en-IN')}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{c.slotTime}</div>
                          </td>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>₹{c.fee || 0}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{
                              padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700,
                              background: c.paymentStatus === 'paid' ? '#dcfce7' : c.paymentStatus === 'pending' ? '#fef3c7' : '#fee2e2',
                              color: c.paymentStatus === 'paid' ? '#16a34a' : c.paymentStatus === 'pending' ? '#d97706' : '#dc2626'
                            }}>
                              {(c.paymentStatus || 'pending').toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{
                              padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700,
                              background: c.status === 'completed' ? '#dcfce7' : c.status === 'confirmed' ? '#dbeafe' : c.status === 'cancelled' ? '#fee2e2' : '#fef3c7',
                              color: c.status === 'completed' ? '#16a34a' : c.status === 'confirmed' ? '#2563eb' : c.status === 'cancelled' ? '#dc2626' : '#d97706'
                            }}>
                              {(c.status || 'pending_payment').replace('_', ' ').toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            );
          })()}
        
                         </div> {/* <-- THIS CLOSES THE TAB CONTENT DIV */}

      {/* EDIT FOOD MODAL */}
      {editingFood && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, maxWidth: 400, width: '90%' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 18 }}>Edit Nutrition: {editingFood.name}</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <label>Calories (kcal)<input type="number" value={editForm.calories} onChange={e => setEditForm({...editForm, calories: e.target.value})} style={input} /></label>
              <label>Protein (g)<input type="number" value={editForm.proteinG} onChange={e => setEditForm({...editForm, proteinG: e.target.value})} style={input} /></label>
              <label>Carbs (g)<input type="number" value={editForm.carbsG} onChange={e => setEditForm({...editForm, carbsG: e.target.value})} style={input} /></label>
              <label>Fat (g)<input type="number" value={editForm.fatG} onChange={e => setEditForm({...editForm, fatG: e.target.value})} style={input} /></label>
              <label>Fiber (g)<input type="number" value={editForm.fiberG} onChange={e => setEditForm({...editForm, fiberG: e.target.value})} style={input} /></label>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
              <button onClick={saveFoodEdit} style={{ ...good, flex: 1, padding: '10px' }}>Save Changes</button>
              <button onClick={() => setEditingFood(null)} style={{ ...btn, flex: 1, padding: '10px' }}>Cancel</button>
            </div>
          </div>
        </div>
            )}

      {/* PREVIEW PLAN MODAL */}
      {previewPlan && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, maxWidth: 900, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Plan Preview</h2>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>
                  Plan ID: {previewPlan._id} • Risk: <strong style={{ color: '#dc2626' }}>{previewPlan.riskLevel?.toUpperCase()}</strong>
                </p>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>
                  Conditions: {(previewPlan.profileSnapshot?.conditions || []).join(', ') || 'None'}
                </p>
              </div>
              <button onClick={() => setPreviewPlan(null)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            {previewPlan.safety?.warnings?.length > 0 && (
              <div style={{ padding: 12, background: '#fef3c7', color: '#92400e', borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
                ⚠️ {previewPlan.safety.warnings[0]}
              </div>
            )}

            <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', paddingBottom: 8 }}>
              {(previewPlan.days || []).map((day, idx) => (
                <button 
                  key={idx}
                  onClick={() => setPreviewDay(idx)}
                  style={{ 
                    padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
                    background: previewDay === idx ? '#0f766e' : '#f1f5f9',
                    color: previewDay === idx ? '#fff' : '#475569',
                    fontWeight: previewDay === idx ? 700 : 500,
                    fontSize: 13
                  }}
                >
                  Day {idx + 1}
                </button>
              ))}
            </div>

            {previewPlan.days && previewPlan.days[previewDay] ? (
              <div>
                <h3 style={{ fontSize: 14, color: '#475569', marginBottom: 12 }}>
                  {new Date(previewPlan.days[previewDay].date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </h3>

                <div style={{ display: 'grid', gap: 12 }}>
                  {(previewPlan.days[previewDay].meals || []).map((meal, idx) => (
                    <div key={idx} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <strong style={{ textTransform: 'uppercase', fontSize: 12, color: '#0f766e' }}>
                          {meal.mealType?.replace('_', ' ')}
                        </strong>
                        <span style={{ fontSize: 12, color: '#64748b' }}>{meal.estimatedCalories} kcal</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{meal.title}</div>
                      <div style={{ fontSize: 13, color: '#475569' }}>
                        {(meal.items || []).map(i => `${i.name} (${i.serving})`).join(' + ')}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 16, padding: 14, background: '#f8fafc', borderRadius: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Daily Nutrition</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 12 }}>
                    <div><div style={{ fontSize: 11, color: '#64748b' }}>Calories</div><div style={{ fontSize: 16, fontWeight: 700 }}>{previewPlan.days[previewDay].dailyNutrition?.calories || 0}</div></div>
                    <div><div style={{ fontSize: 11, color: '#64748b' }}>Protein</div><div style={{ fontSize: 16, fontWeight: 700 }}>{previewPlan.days[previewDay].dailyNutrition?.proteinG || 0}g</div></div>
                    <div><div style={{ fontSize: 11, color: '#64748b' }}>Carbs</div><div style={{ fontSize: 16, fontWeight: 700 }}>{previewPlan.days[previewDay].dailyNutrition?.carbsG || 0}g</div></div>
                    <div><div style={{ fontSize: 11, color: '#64748b' }}>Fat</div><div style={{ fontSize: 16, fontWeight: 700 }}>{previewPlan.days[previewDay].dailyNutrition?.fatG || 0}g</div></div>
                    <div><div style={{ fontSize: 11, color: '#64748b' }}>Fiber</div><div style={{ fontSize: 16, fontWeight: 700 }}>{previewPlan.days[previewDay].dailyNutrition?.fiberG || 0}g</div></div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No meal data available.</div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
              <button 
                onClick={() => { reviewPlan(previewPlan._id, 'rejected'); setPreviewPlan(null); }} 
                style={{ padding: '10px 20px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
              >
                Reject Plan
              </button>
              <button 
                onClick={() => { reviewPlan(previewPlan._id, 'approved'); setPreviewPlan(null); }} 
                style={{ padding: '10px 20px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
              >
                Approve Plan
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminDietCare;

export default AdminDietCare;
