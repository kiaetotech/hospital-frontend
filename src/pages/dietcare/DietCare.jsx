import React, { useEffect, useMemo, useState } from 'react';
import TodayCard from '../../components/dietcare/TodayCard';
import OnboardingWizard from '../../components/dietcare/OnboardingWizard';
import SamplePlan from '../../components/dietcare/SamplePlan';
import {
  getDietCareProfile, saveDietCareProfile, startDietCareTrial, generateDietCarePlan,
  getLatestDietCarePlan, changeDietCareMeal, trackDietCareDay, getDietCareProgress,
  getDietCareMembership, createDietCareMembershipOrder, verifyDietCareMembership,
  getDietCarePendingReviews, reviewDietCarePlan, rateDietCarePlan, runDietCareSafetyCheck,
  getDietCarePromotions, getDietCareFoods, sendDietCareFeedback, getMyDietCareFeedback,
  submitDietCareComplaint, getMyDietCareComplaints
} from '../../services/api';

const initial = {
  age: '', sex: 'male', heightCm: '', weightKg: '', targetWeightKg: '', targetDate: '',
  activityLevel: 'light', goal: 'general_wellness',
  conditions: [], foodPreference: 'no_preference', allergies: [], dislikes: [], region: 'Maharashtra',
  budgetPerDay: 200, mealSourcePreference: 'home_cooked_first', mealPreparer: 'family',
  preferredCuisines: [], regionalFoodsPriority: true,
  wakeTime: '07:00', workStart: '09:00', workEnd: '18:00', cookingAvailability: 'medium',
  productRecommendations: false, disclaimerAcceptedAt: null
};

// space-separated PCOS PCOD so backend normalizeCondition → pcos_pcod
const conditionList = [
  'Diabetes', 'Hypertension', 'PCOS PCOD', 'Thyroid',
  'High Cholesterol', 'Fatty Liver', 'Heart Disease',
  'Kidney Disease', 'Gut Health', 'Arthritis',
  'Weight Management', 'General Wellness'
];

const MEAL_ICON = {
  breakfast: '🌅', mid_morning: '🍎', lunch: '🍛',
  evening_snack: '☕', dinner: '🌙'
};

const S = {
  page: { minHeight: '100vh', background: 'linear-gradient(180deg,#f3f7f4 0%,#f7f9f8 360px,#f5f7fb 100%)', color: '#172820', fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif', paddingBottom: 56 },
  container: { maxWidth: 1480, margin: 'auto', padding: '30px clamp(16px,3vw,38px)' },
  hero: { background: 'radial-gradient(circle at 82% 12%,rgba(151,231,184,.22),transparent 27%),radial-gradient(circle at 5% 100%,rgba(82,173,128,.22),transparent 34%),linear-gradient(118deg,#102b22 0%,#14543a 52%,#18764c 100%)', color: 'white', padding: 'clamp(28px,4vw,52px)', borderRadius: 30, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 28, boxShadow: '0 22px 55px rgba(15,69,43,.19)', position: 'relative', overflow: 'hidden' },
  button: { border: 0, borderRadius: 12, padding: '12px 18px', fontWeight: 750, cursor: 'pointer', fontSize: 14, transition: 'transform .18s ease, box-shadow .18s ease, background .18s ease' },
  primary: { background: '#16764a', color: 'white', boxShadow: '0 7px 18px rgba(22,118,74,.16)' },
  secondary: { background: '#eaf4ed', color: '#17623e', border: '1px solid #dcebe0' },
  danger: { background: '#b91c1c', color: '#fff' },
  card: { background: '#ffffff', border: '1px solid #e5ece7', borderRadius: 22, padding: 25, boxShadow: '0 8px 28px rgba(24,55,38,.045)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 16, marginTop: 22 },
  input: { width: '100%', boxSizing: 'border-box', padding: '12px 14px', border: '1px solid #dce6df', borderRadius: 11, marginTop: 7, background: '#fff', fontSize: 14, color: '#172820', outlineColor: '#62a77c' },
  label: { display: 'block', fontWeight: 650, fontSize: 13, marginBottom: 15 },
  muted: { color: '#718078', fontSize: 13, lineHeight: 1.65 },
  sectionTitle: { fontSize: 21, margin: '30px 0 14px', fontWeight: 800 }
};

const unwrap = r => r?.data?.data ?? r?.data ?? r ?? null;
const money = v => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const fmt1 = n => Number(n || 0).toFixed(1);
const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';

function MacroDonut({ protein = 0, carbs = 0, fat = 0, size = 140 }) {
  const p = Math.max(0, Number(protein) * 4);
  const c = Math.max(0, Number(carbs) * 4);
  const f = Math.max(0, Number(fat) * 9);
  const total = p + c + f || 1;
  const r = 54, cx = 70, cy = 70, sw = 18;
  const circ = 2 * Math.PI * r;
  const segs = [
    { color: '#16764a', len: (p / total) * circ },
    { color: '#3b82f6', len: (c / total) * circ },
    { color: '#f59e0b', len: (f / total) * circ }
  ];
  let offset = 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
      <svg width={size} height={size} viewBox="0 0 140 140">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#eef2ee" strokeWidth={sw} />
        {segs.map((s, i) => {
          const el = (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={sw}
              strokeDasharray={`${s.len} ${circ - s.len}`} strokeDashoffset={-offset}
              strokeLinecap="butt" transform={`rotate(-90 ${cx} ${cy})`} />
          );
          offset += s.len;
          return el;
        })}
      </svg>
      <div style={{ fontSize: 13, lineHeight: 1.9 }}>
        <div><span style={{ display: 'inline-block', width: 10, height: 10, background: '#16764a', borderRadius: 3, marginRight: 8 }} />Protein {fmt1(protein)}g</div>
        <div><span style={{ display: 'inline-block', width: 10, height: 10, background: '#3b82f6', borderRadius: 3, marginRight: 8 }} />Carbs {fmt1(carbs)}g</div>
        <div><span style={{ display: 'inline-block', width: 10, height: 10, background: '#f59e0b', borderRadius: 3, marginRight: 8 }} />Fat {fmt1(fat)}g</div>
      </div>
    </div>
  );
}

function ProgressChart({ data = [] }) {
  const points = data.slice(0, 14).reverse();
  if (points.length < 2) {
    return <p style={S.muted}>Track at least 2 days to see your trend.</p>;
  }
  const w = 320, h = 120, pad = 24;
  const weights = points.map(p => Number(p.weightKg)).filter(n => n > 0);
  const hasWeight = weights.length === points.length;
  const minW = hasWeight ? Math.min(...weights) - 1 : 0;
  const maxW = hasWeight ? Math.max(...weights) + 1 : 100;
  const x = i => pad + (i * (w - pad * 2)) / (points.length - 1);
  const yW = v => h - pad - ((v - minW) / (maxW - minW || 1)) * (h - pad * 2);
  const yC = v => h - pad - (Number(v || 0) / 100) * (h - pad * 2);
  const wPath = hasWeight ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${yW(Number(p.weightKg))}`).join(' ') : '';
  const cPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${yC(p.compliancePercent)}`).join(' ');
  return (
    <div>
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#e2e8e2" />
        {hasWeight && <path d={wPath} fill="none" stroke="#16764a" strokeWidth="2.5" />}
        <path d={cPath} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3" />
      </svg>
      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#64748b' }}>
        <span><span style={{ display: 'inline-block', width: 14, height: 2, background: '#16764a', verticalAlign: 'middle', marginRight: 6 }} />Weight (kg)</span>
        <span><span style={{ display: 'inline-block', width: 14, height: 2, background: '#f59e0b', verticalAlign: 'middle', marginRight: 6 }} />Compliance %</span>
      </div>
    </div>
  );
}

function StatusChip({ status }) {
  const map = {
    active: { bg: '#dcfce7', c: '#166534', label: 'Active' },
    pending_review: { bg: '#fef3c7', c: '#92400e', label: 'Under review' },
    pending_nutritionist_review: { bg: '#fef3c7', c: '#92400e', label: 'Nutritionist review' },
    pending_dietitian_review: { bg: '#fef3c7', c: '#92400e', label: 'Dietitian review' },
    rejected: { bg: '#fee2e2', c: '#991b1b', label: 'Rejected' },
    blocked: { bg: '#fee2e2', c: '#991b1b', label: 'Blocked' }
  };
  const m = map[status] || { bg: '#f1f5f9', c: '#475569', label: status || 'Unknown' };
  return (
    <span style={{ background: m.bg, color: m.c, padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
      {m.label}
    </span>
  );
}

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
  const [complaint, setComplaint] = useState({ category: 'technical', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);
  const [showProfile, setShowProfile] = useState(false);
  const [completedMeals, setCompletedMeals] = useState({});
  const [waterLitres, setWaterLitres] = useState(0);
  const [weightToday, setWeightToday] = useState('');
  const [showGroceryList, setShowGroceryList] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [savingCheckin, setSavingCheckin] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const user = useMemo(() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } }, []);

  const load = async () => {
    try {
      const [p, m, latest, pr, fb, cp, promo] = await Promise.all([
        getDietCareProfile(), getDietCareMembership(), getLatestDietCarePlan(), getDietCareProgress(),
        getMyDietCareFeedback().catch(() => ({ data: { data: [] } })),
        getMyDietCareComplaints().catch(() => ({ data: { data: [] } })),
        getDietCarePromotions().catch(() => ({ data: { data: [] } }))
      ]);
      if (p.data?.data) setProfile(v => ({ ...v, ...p.data.data }));
      setMembership(m.data?.data || null);
      setPlan(latest.data?.data || null);
      setProgress(pr.data?.data || []);
      setFeedback(fb.data?.data || []);
      setComplaints(cp.data?.data || []);
      setPromotions(promo.data?.data || []);
      if (user.role === 'admin') setAdminMode(true);
    } catch (e) {
      if (e.response?.status === 401) setMessage('Your session has expired. Please log in again.');
      else setMessage(e.response?.data?.message || 'Could not load DietCare.');
    }
  };
  useEffect(() => { load(); }, []);

  const update = (key, value) => setProfile(v => ({ ...v, [key]: value }));
  const toggleCondition = c => setProfile(v => ({
    ...v,
    conditions: v.conditions.includes(c) ? v.conditions.filter(x => x !== c) : [...v.conditions, c]
  }));

  const beginTrial = async () => {
    setLoading(true); setMessage('');
    try { const r = await startDietCareTrial(); setMembership(r.data.data); setMessage('Your 3-day DietCare trial is active.'); }
    catch (e) { setMessage(e.response?.data?.message || 'Could not start trial.'); }
    finally { setLoading(false); }
  };

  const runSafety = async () => {
    setLoading(true); setMessage('Checking your goal and health profile…');
    try {
      const finalProfile = { ...profile, conditions: [...(profile.conditions || []), ...(profile._otherConditions || '').split(',').map(x => x.trim()).filter(Boolean)] };
      const r = await runDietCareSafetyCheck(finalProfile);
      setSafetyResult(r.data?.data || null);
      setMessage(r.data?.data?.safety?.blocked ? (r.data?.data?.safety?.warnings?.[0] || 'DietCare cannot automate this goal.') : 'Safety check completed.');
    } catch (e) { setMessage(e.response?.data?.message || 'Safety check failed.'); }
    finally { setLoading(false); }
  };

  const searchFoods = async () => {
    setFoodSearchLoading(true);
    try { const r = await getDietCareFoods(foodQuery); setFoods(r.data?.data || []); }
    catch (e) { setMessage(e.response?.data?.message || 'Food search failed.'); }
    finally { setFoodSearchLoading(false); }
  };

  const generate = async () => {
    if (!profile.age || !profile.heightCm || !profile.weightKg) return setMessage('Please enter age, height and weight.');
    const budget = Number(profile.budgetPerDay);
    if (!Number.isFinite(budget) || budget < 50) return setMessage('Daily food budget must be at least ₹50. Enter a realistic daily amount (e.g., 200).');
    const height = Number(profile.heightCm);
    if (height < 100 || height > 250) return setMessage('Height must be in centimeters (e.g., 170 for 5\'7"). Please correct it.');
    if (!profile.disclaimerAcceptedAt) return setMessage('Please accept the nutrition disclaimer.');
    setLoading(true); setMessage('Building your personalized plan…');
    try {
      const finalProfile = { ...profile, conditions: [...(profile.conditions || []), ...(profile._otherConditions || '').split(',').map(x => x.trim()).filter(Boolean)] };
      await saveDietCareProfile(finalProfile);
      const r = await generateDietCarePlan(finalProfile);
      const data = r.data.data;
      setPlan(data); setSelectedDay(0); setShowProfile(false); setShowWizard(false);
      if (data?.status === 'pending_dietitian_review') setMessage('Your plan has been sent to our certified dietitian for review. You will see it once approved.');
      else if (data?.status === 'pending_nutritionist_review') setMessage('Your plan has been sent to our nutritionist for review. You will see it once approved.');
      else if (data?.status === 'pending_review') setMessage('Plan generated and placed in professional-review workflow.');
      else setMessage('Your personalized plan is ready.');
      await load();
    } catch (e) {
      const err = e.response?.data;
      if (e.response?.status === 403) setMessage(err?.message || 'This condition requires a higher package. Please upgrade.');
      else setMessage(err?.message || 'Plan generation failed.');
    } finally { setLoading(false); }
  };

  const changeMeal = async (dayIndex, mealIndex) => {
    const reason = window.prompt('Why do you want to change this meal? (e.g. too expensive, don\'t like it, too hard to cook)', '');
    if (reason === null) return;
    try { const r = await changeDietCareMeal(plan._id, { dayIndex, mealIndex, reason }); setPlan(r.data.data); setMessage('Meal changed and daily nutrition recalculated.'); }
    catch (e) { setMessage(e.response?.data?.message || 'Could not change this meal.'); }
  };

  const markDay = async () => {
  if (!plan?.days?.[selectedDay]) return;
  setSavingCheckin(true);
  const day = plan.days[selectedDay];
  const meals = (day.meals || []).map((m, i) => ({
    mealType: m.mealType,
    completed: Boolean(completedMeals[`${selectedDay}-${i}`])
  }));
  const compliancePercent = meals.length
    ? Math.round((meals.filter(m => m.completed).length / meals.length) * 100)
    : 0;
  const payload = {
    planId: plan._id, date: day.date, meals,
    waterLitres: Math.max(0, Math.min(20, Number(waterLitres) || 0)),
    compliancePercent
  };
  if (weightToday !== '' && Number(weightToday) >= 20 && Number(weightToday) <= 400) {
    payload.weightKg = Number(weightToday);
  }
  try {
    const r = await trackDietCareDay(payload);
    setProgress(v => [r.data.data, ...v.filter(x => String(x._id) !== String(r.data.data._id))]);
    setMessage(`Daily check-in saved: ${compliancePercent}% meal completion.`);
  } catch (e) {
    setMessage(e.response?.data?.message || 'Tracking failed.');
  } finally {
    setSavingCheckin(false);
  }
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
        key: key_id, amount: order.amount, currency: order.currency, name: 'HospitalHub DietCare',
        description: `DietCare ${planName} membership`, order_id: order.id,
        prefill: { name: u?.name || user.name || '', email: u?.email || user.email || '', contact: (u?.phone || user.phone || '').replace('+91', '') },
        handler: async response => {
          try { const v = await verifyDietCareMembership({ ...response, membershipId }); setMembership(v.data.data); setMessage('Payment verified and membership activated.'); }
          catch (e) { setMessage(e.response?.data?.message || 'Payment verification failed. Check membership status before retrying.'); }
        },
        modal: { ondismiss: () => setMessage('Payment window closed. If money was deducted, check membership status before paying again.') }
      });
      rz.open();
    } catch (e) { setMessage(e.response?.data?.message || e.message || 'Membership payment could not be started.'); }
    finally { setLoading(false); }
  };

  const submitRating = async () => {
    if (!plan?._id || !rating) return setMessage('Please select a rating from 1 to 5.');
    try { const r = await rateDietCarePlan({ planId: plan._id, rating, comment: ratingComment, category: 'plan_quality' }); setFeedback(v => [r.data.data, ...v.filter(x => String(x._id) !== String(r.data.data._id))]); setRatingComment(''); setMessage('Thank you. Your rating was submitted.'); }
    catch (e) { setMessage(e.response?.data?.message || 'Rating could not be submitted.'); }
  };

  const submitFeedback = async () => {
    if (!feedbackComment.trim()) return setMessage('Please enter your feedback.');
    try { const r = await sendDietCareFeedback({ planId: plan?._id, comment: feedbackComment, category: 'usability' }); setFeedback(v => [r.data.data, ...v]); setFeedbackComment(''); setMessage('Feedback submitted successfully.'); }
    catch (e) { setMessage(e.response?.data?.message || 'Feedback could not be submitted.'); }
  };

  const submitComplaint = async () => {
    if (!complaint.subject.trim() || !complaint.message.trim()) return setMessage('Complaint subject and details are required.');
    try { const r = await submitDietCareComplaint({ ...complaint, planId: plan?._id, membershipId: membership?._id }); setComplaints(v => [r.data.data, ...v]); setComplaint({ category: 'technical', subject: '', message: '' }); setMessage('Complaint submitted.'); }
    catch (e) { setMessage(e.response?.data?.message || 'Complaint could not be submitted.'); }
  };

  const loadReviews = async () => { try { const r = await getDietCarePendingReviews(); setReviews(r.data?.data || []); } catch (e) { setMessage(e.response?.data?.message || 'Could not load review queue.'); } };
  const review = async (id, decision) => { try { await reviewDietCarePlan(id, { decision }); await loadReviews(); if (plan?._id === id) await load(); } catch (e) { setMessage(e.response?.data?.message || 'Review failed.'); } };

    const trackedDates = new Set(progress.map(p => new Date(p.date).toDateString()));
  const streak = (() => { let n = 0; const d = new Date(); d.setHours(0, 0, 0, 0); while (trackedDates.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); } return n; })();

  const trackedToday = trackedDates.has(new Date().toDateString());
  const onMealToggle = (mealIndex, checked) =>
    setCompletedMeals(v => ({ ...v, [`${selectedDay}-${mealIndex}`]: checked }));

  const todayCompliance = progress[0]?.compliancePercent || 0;
  const latestWeight = progress.find(p => p.weightKg)?.weightKg;

  const activeDay = plan?.days?.[selectedDay];
  const groceryItems = [...new Map((plan?.days || []).flatMap(day =>
    (day.meals || []).flatMap(meal => (meal.items || []).map(item => [String(item.name || '').toLowerCase(), String(item.name || '').trim()]))
  ).filter(([key, value]) => key && value)).values()].sort((a, b) => a.localeCompare(b));
  const activeMembership = membership && ['trial', 'active'].includes(membership.status) && membership.expiresAt && new Date(membership.expiresAt) >= new Date();
  const pendingReview = plan && ['pending_review', 'pending_nutritionist_review', 'pending_dietitian_review'].includes(plan.status);
  const planLocked = plan && (plan.locked || (plan.days && plan.days.length === 0 && pendingReview));

  return (
    <main style={S.page}>
      <style>{`
        .dc-shell{display:grid;grid-template-columns:238px minmax(0,1fr);gap:24px;align-items:start;margin-top:24px}
        .dc-nav{position:sticky;top:18px;display:flex;flex-direction:column;gap:5px;padding:15px;background:rgba(255,255,255,.96);border:1px solid #e3ebe5;border-radius:22px;box-shadow:0 10px 30px rgba(24,55,38,.055);max-height:calc(100vh - 36px);overflow-y:auto}
        .dc-nav a{display:flex;align-items:center;gap:11px;text-decoration:none;color:#456052;border-radius:12px;padding:11px 12px;font-size:13px;font-weight:700;transition:background .18s ease,color .18s ease,transform .18s ease}
        .dc-nav a:hover{background:#f0f7f2;color:#145b39;transform:translateX(2px)}
        .dc-nav a.active{background:linear-gradient(100deg,#e4f3e9,#f1f8f3);color:#145b39;box-shadow:inset 3px 0 #238653}
        .dc-nav small{display:block;color:#91a097;font-size:10px;font-weight:800;margin:15px 10px 6px;text-transform:uppercase;letter-spacing:1.25px}
        .dc-workspace{min-width:0}
        .dc-workspace>section{scroll-margin-top:20px}
        .dc-workspace>section h2{color:#1c3528;letter-spacing:-.45px}
        .dc-workspace>section h3{color:#345442}
        .dc-workspace>section[style*="marginTop"]{box-shadow:0 8px 28px rgba(24,55,38,.045)}
        .dc-card-hover{transition:transform .2s ease,box-shadow .2s ease;border:1px solid #e4ece6!important}
        .dc-card-hover:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(24,55,38,.085)}
        .dc-meal-done{border-color:#9bd6b0!important;background:#f1fbf4!important}
        .dc-meal-check{display:flex;align-items:center;gap:8px;color:#17623e;font-size:12px;font-weight:750;cursor:pointer}
        .dc-feature-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        .dc-feature{padding:20px;border:1px solid #e3ece5;border-radius:17px;background:linear-gradient(145deg,#fff,#f6faf7)}
        .dc-feature-icon{width:44px;height:44px;border-radius:14px;background:#e7f4eb;display:grid;place-items:center;font-size:21px;margin-bottom:13px}
        .dc-section-kicker{font-size:10px;font-weight:850;letter-spacing:1.55px;color:#278052;text-transform:uppercase}
        .dc-hero-title{letter-spacing:-1.4px;line-height:1.08}
        .dc-workspace button:hover:not(:disabled){filter:brightness(.98);transform:translateY(-1px)}
        .dc-workspace button:disabled{opacity:.58;cursor:not-allowed}
        .dc-workspace input:focus,.dc-workspace select:focus,.dc-workspace textarea:focus{outline:3px solid rgba(52,133,86,.13);border-color:#67a77d}
        @media(max-width:1100px){.dc-shell{grid-template-columns:210px minmax(0,1fr);gap:18px}.dc-nav{padding:11px}.dc-nav a{font-size:12px;padding:10px}}
        @media(max-width:900px){.dc-shell{grid-template-columns:1fr}.dc-nav{position:relative;top:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));max-height:none}.dc-nav a{font-size:12px;padding:9px}.dc-nav small{grid-column:1/-1}}
        @media(max-width:700px){#dc-overview{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
        @media(max-width:560px){.dc-nav{grid-template-columns:repeat(2,minmax(0,1fr));padding:9px}.dc-feature-grid{grid-template-columns:1fr}.dc-card{padding:17px!important}.dc-workspace>section{border-radius:18px!important}.dc-hero-title{letter-spacing:-.8px}}
        @media(max-width:420px){#dc-overview{grid-template-columns:1fr!important}}
        @media print{.dc-nav,.dc-no-print,button{display:none!important}.dc-shell{display:block}body{background:#fff!important}}
      `}</style>
      <div style={S.container}>
        <header style={S.hero}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: 2, opacity: .8 }}>HOSPITALHUB · DIETCARE</div>
            <h1 className="dc-hero-title" style={{ fontSize: 'clamp(30px,5vw,46px)', margin: '12px 0' }}>Eat better. Live healthier.</h1>
            <p style={{ maxWidth: 520, lineHeight: 1.7, opacity: .9 }}>
              Your personalised nutrition companion for everyday health, balanced meals and sustainable progress.
            </p>
            <button style={{ ...S.button, background: '#fff', color: '#145b39' }} onClick={() => setShowWizard(true)}>
  {plan ? 'Update my nutrition profile' : 'Create my nutrition plan'}
</button>
          </div>
          <div style={{ background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.18)', backdropFilter: 'blur(8px)', borderRadius: 20, padding: 25, minWidth: 210 }}>
            <div style={{ fontSize: 13, opacity: .8 }}>YOUR DIETCARE STATUS</div>
            <div style={{ fontSize: 24, fontWeight: 800, margin: '12px 0' }}>{activeMembership ? 'Active' : 'Get started'}</div>
            <div style={{ fontSize: 13, opacity: .85 }}>
              {activeMembership ? `🔥 ${streak}-day streak` : 'Start your nutrition journey today.'}
            </div>
          </div>
        </header>
        <div className="dc-shell">
          <aside className="dc-nav dc-no-print" aria-label="DietCare navigation">
            <small>My nutrition</small>
            {[
              ['overview','⌂','Overview','dc-overview'],
              ['ai-plan','✦','AI Meal Plan','dc-ai-plan'],
              ['meal-planner','▦','Meal Planner','dc-plan'],
              ['food-explorer','◉','Food Explorer','dc-foods'],
              ['grocery','🛒','Grocery List','dc-grocery'],
              ['coach','✧','AI Nutrition Coach','dc-coach'],
              ['dietitian','✚','Ask a Dietitian','dc-dietitian'],
              ['nutritionist','♧','Ask a Nutritionist','dc-nutritionist'],
              ['progress','↗','My Progress','dc-progress'],
              ['profile','♡','Health Profile','dc-health-profile'],
              ['membership','♛','Membership','dc-membership'],
              ['support','?','Support','dc-support']
            ].map(([key,icon,label,target]) => (
              <a key={key} href={`#${target}`} className={activeTab===key?'active':''} onClick={()=>setActiveTab(key)}>
                <span aria-hidden="true" style={{width:20,textAlign:'center',fontSize:16}}>{icon}</span>{label}
              </a>
            ))}
            <small>Account</small>
            <a href="#dc-account" onClick={()=>setActiveTab('profile')}><span style={{width:20,textAlign:'center'}}>⚙</span>Settings &amp; Privacy</a>
          </aside>
          <div className="dc-workspace">

        {message && (
          <div role="status" style={{ marginTop: 18, padding: 14, borderRadius: 12, background: '#e8f5ec', color: '#185d38' }}>{message}</div>
        )}

	{plan && plan.days?.length > 0 && !pendingReview && (
  <div style={{ marginTop: 20 }}>
    <TodayCard
      plan={plan}
      selectedDay={selectedDay}
      completedMeals={completedMeals}
      waterLitres={waterLitres}
      streak={streak}
      trackedToday={trackedToday}
      onMealToggle={onMealToggle}
      onWaterChange={setWaterLitres}
      onSaveDay={markDay}
      saving={savingCheckin}
    />
  </div>
)}

{!plan && <SamplePlan onStart={() => setShowWizard(true)} />}

        <section id="dc-overview" className="dc-overview" style={{...S.grid,scrollMarginTop:18}}>
          <div className="dc-card-hover" style={S.card}>
            <div style={S.muted}>CURRENT PLAN</div>
            <h2 style={{ fontSize: 25, margin: '10px 0' }}>
              {plan ? (pendingReview ? 'Under review' : 'Personalised plan') : 'No plan yet'}
            </h2>
            <p style={S.muted}>
              {plan ? (pendingReview ? 'Our professional will review this shortly.' : `${plan.days?.length || 0}-day plan ready.`) : 'Build a meal plan around your goals and preferences.'}
            </p>
            {plan && <StatusChip status={plan.status} />}
          </div>

          <div className="dc-card-hover" style={S.card}>
            <div style={S.muted}>MEMBERSHIP</div>
            <h2 style={{ fontSize: 25, margin: '10px 0' }}>{activeMembership ? 'You are covered' : 'Start with a trial'}</h2>
            <p style={S.muted}>
              {membership ? `${membership.plan?.toUpperCase() || ''} • ${membership.status || ''}${membership.expiresAt ? ` • expires ${fmtDate(membership.expiresAt)}` : ''}` : 'Start your nutrition journey with DietCare.'}
            </p>
            {!activeMembership && <button style={{ ...S.button, ...S.primary }} onClick={beginTrial} disabled={loading}>Start free 3-day trial</button>}
          </div>

          <div className="dc-card-hover" style={S.card}>
            <div style={S.muted}>MEAL COMPLETION</div>
            <h2 style={{ fontSize: 34, margin: '10px 0' }}>{todayCompliance}%</h2>
            <div style={{ height: 9, background: '#edf1ed', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ width: `${todayCompliance}%`, height: '100%', background: '#24945b', borderRadius: 20 }} />
            </div>
            <p style={S.muted}>{progress.length} days tracked{latestWeight ? ` • ${latestWeight} kg` : ''}</p>
          </div>

          <div className="dc-card-hover" style={S.card}>
            <div style={S.muted}>STREAK</div>
            <h2 style={{ fontSize: 25, margin: '10px 0' }}>🔥 {streak} days</h2>
            <p style={S.muted}>Consecutive tracked days.</p>
          </div>
        </section>

        <section id="dc-ai-plan" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <div className="dc-section-kicker">Personalised nutrition journey</div>
          <h2 style={{margin:'8px 0'}}>Create your AI meal plan</h2>
          <p style={S.muted}>Tell DietCare about your health profile, food preferences, routine and budget. A safety check runs before plan generation. Eligible users can start with a three-day trial plan.</p>
          <div className="dc-feature-grid" style={{margin:'18px 0'}}>
            <div className="dc-feature"><div className="dc-feature-icon">🥗</div><b>Made around your food preferences</b><p style={S.muted}>Indian meals, regional choices and dietary preferences.</p></div>
            <div className="dc-feature"><div className="dc-feature-icon">🛡️</div><b>Safety screening first</b><p style={S.muted}>Some conditions require professional review or may not be suitable for automated planning.</p></div>
          </div>
          <button style={{...S.button,...S.primary}} onClick={()=>setShowWizard(true)}> {plan ? 'Update health & food profile' : 'Start my meal plan'} </button>
          {!activeMembership && <button style={{...S.button,...S.secondary,marginLeft:8}} onClick={beginTrial} disabled={loading}>Activate free 3-day trial</button>}
        </section>

        {showWizard && (
          <OnboardingWizard
            profile={profile}
            onUpdate={update}
            onComplete={async () => { await generate(); }}
            onCancel={() => setShowWizard(false)}
            loading={loading}
          />
        )}

        <section id="dc-membership" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <h2 style={{ marginTop: 0 }}>Membership & payment</h2>
          <p style={S.muted}>{membership ? `${membership.plan?.toUpperCase() || ''} • ${membership.status || ''} • ${membership.expiresAt ? `expires ${fmtDate(membership.expiresAt)}` : ''}` : 'Start with a free 3-day trial.'}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12 }}>
            {[['monthly', 199], ['quarterly', 499], ['yearly', 1499]].map(([p, a]) => (
              <button key={p} disabled={loading} onClick={() => subscribe(p)} style={{ ...S.button, ...S.secondary, display: 'flex', flexDirection: 'column', gap: 4, padding: 16 }}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', opacity: .7 }}>{p[0].toUpperCase() + p.slice(1)}</div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>{money(a)}</div>
              </button>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: 14, background: '#f8fafc', borderRadius: 10, fontSize: 13 }}>
            <b>Payment safety</b>
            <p style={{ margin: '6px 0 0', color: '#555' }}>Payment is verified server-side. If checkout closes after money is deducted, check membership status before attempting another payment.</p>
          </div>
        </section>

        {plan && (
          <section id="dc-plan" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
              <div>
                <h2 style={{ marginTop: 0, marginBottom: 6 }}>
                  {pendingReview ? 'Your plan is being reviewed' : `Your ${plan.days?.length || 0}-day plan`}
                </h2>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13, color: '#64748b', flexWrap: 'wrap' }}>
                  <StatusChip status={plan.status} />
                  <span>Risk: <b>{plan.riskLevel || 'n/a'}</b></span>
                </div>
              </div>
              {!pendingReview && plan.days?.length > 0 && (
                <button onClick={markDay} style={{ ...S.button, ...S.primary }}>Save daily check-in</button>
              )}
            </div>

            {pendingReview && (
              <div style={{ padding: 16, background: '#fff7ed', borderRadius: 12, border: '1px solid #fed7aa', marginBottom: 16, fontSize: 14 }}>
                <b style={{ color: '#9a3412' }}>
                  {plan.status === 'pending_dietitian_review' ? '👨‍⚕️ Your plan is being reviewed by our certified dietitian'
                    : plan.status === 'pending_nutritionist_review' ? '🥗 Your plan is being reviewed by our nutritionist'
                    : '📋 Your plan is being reviewed by our professional'}
                </b>
                <p style={{ margin: '8px 0 0', color: '#7c2d12', fontSize: 13 }}>
                  This plan will be visible once an authorized professional approves it. You'll receive an update when it's ready. This is nutrition guidance, not a diagnosis or treatment plan.
                </p>
              </div>
            )}

            {plan.safety?.blocked && (
              <div style={{ padding: 14, background: '#fee2e2', borderRadius: 10, marginBottom: 16, color: '#991b1b' }}>
                <b>Plan blocked for safety.</b> {(plan.safety.reasons || []).join(' ')}
              </div>
            )}

            {plan.days && plan.days.length > 0 && (
              <>
                <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, marginBottom: 16 }}>
                  {plan.days.map((d, i) => {
                    const isToday = new Date(d.date).toDateString() === new Date().toDateString();
                    const done = trackedDates.has(new Date(d.date).toDateString());
                    return (
                      <button key={i} onClick={() => setSelectedDay(i)}
                        style={{
                          padding: '10px 18px', borderRadius: 10, border: 'none',
                          cursor: 'pointer', whiteSpace: 'nowrap', fontSize: 13,
                          fontWeight: i === selectedDay ? 700 : 500,
                          background: i === selectedDay ? '#0f766e' : '#f1f5f9',
                          color: i === selectedDay ? '#fff' : '#475569'
                        }}>
                        Day {i + 1}{isToday ? ' • Today' : ''}{done ? ' ✓' : ''}
                      </button>
                    );
                  })}
                </div>

                {activeDay && (
                  <div>
                    <h3 style={{ fontSize: 16, color: '#475569', marginBottom: 14 }}>
                      {new Date(activeDay.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 12, marginBottom: 16 }}>
                      <div style={{ padding: 16, borderRadius: 15, background: '#effaf3', border: '1px solid #d8f0df' }}>
                        <div style={{ fontSize: 12, color: '#47765a', fontWeight: 800 }}>WATER CHECK-IN</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 9 }}>
                          <button type="button" aria-label="Remove 250 ml water" onClick={() => setWaterLitres(v => Math.max(0, Number((Number(v) - .25).toFixed(2))))} style={{ ...S.button, ...S.secondary, padding: '7px 11px' }}>−</button>
                          <b style={{ fontSize: 23 }}>{fmt1(waterLitres)} L</b>
                          <button type="button" aria-label="Add 250 ml water" onClick={() => setWaterLitres(v => Math.min(20, Number((Number(v) + .25).toFixed(2))))} style={{ ...S.button, ...S.secondary, padding: '7px 11px' }}>+</button>
                        </div>
                        <div style={S.muted}>Record intake; follow your clinician's advice.</div>
                      </div>
                      <label style={{ ...S.label, margin: 0, padding: 16, borderRadius: 15, background: '#f4f7ff', border: '1px solid #e0e8ff' }}>
                        TODAY'S WEIGHT (KG)
                        <input style={{ ...S.input, marginTop: 10 }} type="number" min="20" max="400" step="0.1" placeholder="Optional check-in" value={weightToday} onChange={e => setWeightToday(e.target.value)} />
                        <span style={S.muted}>Optional progress entry.</span>
                      </label>
                    </div>
                    <div style={{ display: 'grid', gap: 14 }}>
                      {(activeDay.meals || []).map((m, i) => (
                        <div key={i} className={completedMeals[`${selectedDay}-${i}`] ? 'dc-meal-done' : ''} style={{ padding: 18, border: '1px solid #e2e8f0', borderRadius: 16, background: '#fff' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: 20 }}>{MEAL_ICON[m.mealType] || '🍽️'}</span>
                              <b style={{ textTransform: 'uppercase', fontSize: 12, color: '#0f766e', letterSpacing: 1 }}>
                                {m.mealType?.replace('_', ' ')}
                              </b>
                            </div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700, color: '#475569' }}>
                                {Math.round(m.estimatedCalories || 0)} kcal
                              </span>
                              <button onClick={() => changeMeal(selectedDay, i)} style={{ ...S.button, ...S.secondary, padding: '6px 12px', fontSize: 12 }}>
                                Change this meal
                              </button>
                            </div>
                          </div>
                          <label className="dc-meal-check" style={{ margin: '2px 0 12px' }}>
                            <input type="checkbox" checked={Boolean(completedMeals[`${selectedDay}-${i}`])}
                              onChange={e => setCompletedMeals(v => ({ ...v, [`${selectedDay}-${i}`]: e.target.checked }))} />
                            {completedMeals[`${selectedDay}-${i}`] ? 'Meal completed' : 'Mark this meal as completed'}
                          </label>
                          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{m.title}</div>
                          <div style={{ fontSize: 13, color: '#475569', marginBottom: 10, lineHeight: 1.6 }}>
                            {(m.items || []).map(x => `${x.name} (${x.serving})`).join(' + ')}
                          </div>
                          {(m.alternatives || []).length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                              <span style={{ fontSize: 12, color: '#94a3b8' }}>Alternatives:</span>
                              {(m.alternatives || []).map((a, ai) => (
                                <span key={ai} style={{ fontSize: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 999, padding: '3px 10px', color: '#475569' }}>
                                  {a.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: 20, padding: 18, background: '#f0fdfa', borderRadius: 14 }}>
                      <div style={{ fontWeight: 700, marginBottom: 12 }}>Daily nutrition</div>
                      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                        <MacroDonut protein={activeDay.dailyNutrition?.proteinG} carbs={activeDay.dailyNutrition?.carbsG} fat={activeDay.dailyNutrition?.fatG} />
                        <div style={{ fontSize: 13, lineHeight: 2, color: '#134e4a' }}>
                          <div><b>{Math.round(activeDay.dailyNutrition?.calories || 0)} kcal</b>{plan.targets?.calories ? ` / ${plan.targets.calories} target` : ''}</div>
                          <div>Protein {fmt1(activeDay.dailyNutrition?.proteinG)}g{plan.targets?.proteinG ? ` / ${plan.targets.proteinG}g` : ''}</div>
                          <div>Carbs {fmt1(activeDay.dailyNutrition?.carbsG)}g{plan.targets?.carbsG ? ` / ${plan.targets.carbsG}g` : ''}</div>
                          <div>Fat {fmt1(activeDay.dailyNutrition?.fatG)}g{plan.targets?.fatG ? ` / ${plan.targets.fatG}g` : ''}</div>
                          <div>Fibre {fmt1(activeDay.dailyNutrition?.fiberG)}g{plan.targets?.fiberG ? ` / ${plan.targets.fiberG}g` : ''}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {!plan && <section id="dc-plan" style={{...S.card,marginTop:24,scrollMarginTop:18}}>
          <h2 style={{marginTop:0}}>Your Meal Planner</h2><p style={S.muted}>Your personalised meal calendar will appear here after you complete the AI Meal Plan setup.</p>
          <button style={{...S.button,...S.primary}} onClick={()=>setShowWizard(true)}>Create my meal plan</button>
        </section>}
        {(!plan || groceryItems.length === 0) && <section id="dc-grocery" style={{...S.card,marginTop:24,scrollMarginTop:18}}>
          <h2 style={{marginTop:0}}>Smart Grocery List</h2><p style={S.muted}>Your ingredient checklist will be created from your active meal plan.</p>
        </section>}

        <section id="dc-coach" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <div className="dc-section-kicker">Everyday nutrition guidance</div>
          <h2 style={{margin:'8px 0'}}>AI Nutrition Coach</h2>
          <p style={S.muted}>Get educational help with food choices, meal ideas and understanding your plan. AI guidance is not a diagnosis or a substitute for medical care.</p>
          <div className="dc-feature-grid">
            <div className="dc-feature"><div className="dc-feature-icon">💬</div><b>Understand your meals</b><p style={S.muted}>Use your meal plan and food explorer to learn about ingredients and balanced choices.</p></div>
            <div className="dc-feature"><div className="dc-feature-icon">🎓</div><b>Learn at your pace</b><p style={S.muted}>Nutrition education and practical healthy-eating guidance.</p></div>
          </div>
          <p style={{...S.muted,marginTop:12}}>Interactive AI chat is not connected by this page yet; this section does not pretend to submit chat requests.</p>
        </section>

        <section id="dc-dietitian" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <div className="dc-section-kicker">Professional support</div><h2 style={{margin:'8px 0'}}>Ask a Dietitian</h2>
          <p style={S.muted}>Find qualified dietitian support for personalised nutrition guidance and appropriate follow-up.</p>
          <div className="dc-feature-grid"><div className="dc-feature"><div className="dc-feature-icon">👩‍⚕️</div><b>Professional profile</b><p style={S.muted}>Qualifications, experience, specialisation and languages should be displayed after verification.</p></div><div className="dc-feature"><div className="dc-feature-icon">📅</div><b>Consultation access</b><p style={S.muted}>Availability, booking and consultation history require the professional-booking service.</p></div></div>
          <p style={{...S.muted,marginTop:12}}>Booking is not wired in the supplied API file. Do not accept payment or show a confirmed appointment until the backend booking and membership entitlements are implemented.</p>
        </section>

        <section id="dc-nutritionist" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <div className="dc-section-kicker">Professional support</div><h2 style={{margin:'8px 0'}}>Ask a Nutritionist</h2>
          <p style={S.muted}>Access qualified nutrition professionals for healthy eating, food habits and nutrition education.</p>
          <div className="dc-feature-grid"><div className="dc-feature"><div className="dc-feature-icon">🥼</div><b>Verified expertise</b><p style={S.muted}>Qualifications, experience, areas of expertise and languages.</p></div><div className="dc-feature"><div className="dc-feature-icon">🗓️</div><b>Appointments and follow-up</b><p style={S.muted}>Consultation scheduling and follow-up history when supported by the connected service.</p></div></div>
          <p style={{...S.muted,marginTop:12}}>Booking is not wired in the supplied API file. Consultation access must be controlled by package entitlements on the backend.</p>
        </section>

        <section id="dc-health-profile" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <div className="dc-section-kicker">Your information</div><h2 style={{margin:'8px 0'}}>Health Profile</h2>
          <p style={S.muted}>Your profile helps personalise meal planning. Review it before generating or updating a plan.</p>
          <div className="dc-feature-grid">
            <div className="dc-feature"><b>Personal details</b><p style={S.muted}>Age: {profile.age || 'Not provided'} · Sex: {profile.sex || 'Not provided'}<br/>Height: {profile.heightCm || '—'} cm · Weight: {profile.weightKg || '—'} kg</p></div>
            <div className="dc-feature"><b>Food and health preferences</b><p style={S.muted}>Region: {profile.region || '—'} · Food preference: {(profile.foodPreference || '—').split('_').join(' ')}<br/>Conditions: {(profile.conditions || []).join(', ') || 'Not provided'}</p></div>
          </div>
          <button style={{...S.button,...S.secondary,marginTop:14}} onClick={()=>setShowWizard(true)}>Edit health profile</button>
        </section>

        <section id="dc-foods" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <h2 style={{ marginTop: 0 }}>Food explorer · verified food database</h2>
          <p style={S.muted}>Search the verified natural-food database. Sponsored products are never included in this nutrition search.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input value={foodQuery} onChange={e => setFoodQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') searchFoods(); }} placeholder="Search food, local name or tag" style={{ ...S.input, flex: 1, minWidth: 220, marginTop: 0 }} />
            <button onClick={searchFoods} disabled={foodSearchLoading} style={{ ...S.button, ...S.secondary }}>{foodSearchLoading ? 'Searching…' : 'Search'}</button>
          </div>
          {foods.length > 0 && (
            <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
              {foods.map(f => (
                <div key={f._id} style={{ padding: 12, border: '1px solid #e5e7eb', borderRadius: 10 }}>
                  <b>{f.name}</b>
                  <div style={{ fontSize: 12, color: '#555' }}>{f.servingSize} • {f.nutrition?.calories || 0} kcal • {f.nutrition?.proteinG || 0}g protein</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {plan && groceryItems.length > 0 && (
          <section id="dc-grocery" className="dc-print" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <div><h2 style={{ margin: 0 }}>Smart grocery list</h2><p style={S.muted}>Compiled from ingredients in your current meal plan. Check servings and quantities against each recipe.</p></div>
              <div className="dc-no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button style={{ ...S.button, ...S.secondary }} onClick={() => setShowGroceryList(v => !v)}>{showGroceryList ? 'Hide list' : `View ${groceryItems.length} ingredients`}</button>
                <button style={{ ...S.button, ...S.primary }} onClick={() => window.print()}>Print plan / list</button>
              </div>
            </div>
            {showGroceryList && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 9, marginTop: 12 }}>
              {groceryItems.map(item => <label key={item} style={{ display: 'flex', gap: 9, alignItems: 'center', padding: 10, border: '1px solid #e5eee8', borderRadius: 10, fontSize: 13 }}>
                <input type="checkbox" /> {item}
              </label>)}
            </div>}
          </section>
        )}

        {profile.productRecommendations && promotions.length > 0 && (
          <section style={{ ...S.card, marginTop: 24 }}>
            <h2 style={{ marginTop: 0 }}>Sponsored recommendations</h2>
            <p style={S.muted}>Sponsored placements are paid advertisements and are kept separate from your nutrition calculation, safety assessment and professional review.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
              {promotions.map(p => (
                <div key={p._id} style={{ padding: 14, border: '1px solid #e5e7eb', borderRadius: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#0f766e' }}>SPONSORED</div>
                  <b>{p.name}</b>
                  <div style={{ fontSize: 13, color: '#555' }}>{p.brandName || p.advertiserName || 'Partner'}</div>
                  {p.productUrl && <a href={p.productUrl} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: '#0f766e' }}>View offer →</a>}
                </div>
              ))}
            </div>
          </section>
        )}

        {plan && (
          <section style={{ ...S.card, marginTop: 24 }}>
            <h2 style={{ marginTop: 0 }}>Rating & feedback</h2>
            <div style={{ display: 'flex', gap: 6, margin: '10px 0' }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" onClick={() => setRating(n)}
                  style={{ border: 0, borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: 14, fontWeight: 700, background: n <= rating ? '#fbbf24' : '#f3f4f6', color: n <= rating ? '#78350f' : '#64748b' }}>
                  {n} ★
                </button>
              ))}
            </div>
            <textarea value={ratingComment} onChange={e => setRatingComment(e.target.value)} placeholder="Optional rating comment" style={{ ...S.input, minHeight: 70 }} />
            <button onClick={submitRating} style={{ ...S.button, ...S.primary, marginTop: 8 }}>Submit rating</button>
            <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
            <textarea value={feedbackComment} onChange={e => setFeedbackComment(e.target.value)} placeholder="Tell us what worked or what should be improved" style={{ ...S.input, minHeight: 90 }} />
            <button onClick={submitFeedback} style={{ ...S.button, ...S.secondary, marginTop: 8 }}>Send feedback</button>
            {feedback.length > 0 && <p style={S.muted}>Your latest feedback status: {feedback[0].status}.</p>}
          </section>
        )}

        <section id="dc-support" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
          <h2 style={{ marginTop: 0 }}>Support centre</h2>
          <p style={S.muted}>Use this for payment, plan, meal, technical or service issues. Do not include emergency medical information here.</p>
          <div style={{ display: 'grid', gap: 10 }}>
            <select value={complaint.category} onChange={e => setComplaint(v => ({ ...v, category: e.target.value }))} style={S.input}>
              {['technical', 'payment', 'membership', 'plan', 'meal', 'professional_review', 'other'].map(x => <option key={x} value={x}>{x.replace('_', ' ')}</option>)}
            </select>
            <input value={complaint.subject} onChange={e => setComplaint(v => ({ ...v, subject: e.target.value }))} placeholder="Subject" style={S.input} />
            <textarea value={complaint.message} onChange={e => setComplaint(v => ({ ...v, message: e.target.value }))} placeholder="Describe the issue" style={{ ...S.input, minHeight: 100 }} />
            <button onClick={submitComplaint} style={{ ...S.button, ...S.danger }}>Submit complaint</button>
          </div>
          {complaints.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <b>My complaints</b>
              {complaints.slice(0, 5).map(c => (
                <div key={c._id} style={{ padding: '10px 0', borderTop: '1px solid #eee' }}>
                  <div>{c.subject} — <b>{c.status}</b></div>
                  {c.adminResponse && <div style={{ fontSize: 13, color: '#555' }}>Response: {c.adminResponse}</div>}
                </div>
              ))}
            </div>
          )}
        </section>

        {progress.length > 0 && (
          <section id="dc-progress" style={{ ...S.card, marginTop: 24, scrollMarginTop: 18 }}>
            <h2 style={{ marginTop: 0 }}>Your progress & consistency</h2>
            <ProgressChart data={progress} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 10, marginTop: 16 }}>
              {progress.slice(0, 7).map(x => (
                <div key={x._id} style={{ padding: 12, background: '#f8fafc', borderRadius: 10 }}>
                  <b>{fmtDate(x.date)}</b>
                  <div style={{ fontSize: 13 }}>{x.compliancePercent || 0}% compliance</div>
                  {x.weightKg && <div style={{ fontSize: 13 }}>{x.weightKg} kg</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        {adminMode && (
          <section style={{ ...S.card, marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0 }}>DietCare review queue</h2>
              <button onClick={loadReviews} style={{ ...S.button, ...S.secondary }}>Refresh</button>
            </div>
            {reviews.length === 0 ? <p style={S.muted}>No pending plans loaded. Click Refresh.</p> : reviews.map(r => (
              <div key={r._id} style={{ padding: 14, borderTop: '1px solid #eee' }}>
                <b>{r._id}</b>
                <div style={{ fontSize: 13, color: '#555', marginTop: 4 }}>Risk: {r.riskLevel} • {(r.profileSnapshot?.conditions || []).join(', ') || 'General'}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button onClick={() => review(r._id, 'approved')} style={{ ...S.button, ...S.primary, padding: '8px 14px', fontSize: 13 }}>Approve</button>
                  <button onClick={() => review(r._id, 'rejected')} style={{ ...S.button, ...S.danger, padding: '8px 14px', fontSize: 13 }}>Reject</button>
                </div>
              </div>
            ))}
          </section>
        )}

        <section id="dc-account" style={{...S.card,marginTop:24,scrollMarginTop:18}}>
          <h2 style={{marginTop:0}}>Settings &amp; Privacy</h2>
          <p style={S.muted}>Review your saved health information and account preferences. Privacy controls should be connected to the account settings service before offering data deletion or consent changes here.</p>
        </section>
        <footer style={{ textAlign: 'center', color: '#829087', fontSize: 12, padding: '30px 10px' }}>
          DietCare by HospitalHub · Nutrition support for healthier everyday living
        </footer>
          </div>
        </div>
      </div>
    </main>
  );
}