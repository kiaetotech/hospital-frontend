import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDietCarePlans, getDietCareMembership } from '../../services/api';

// Only used while the plans request is in flight or if it fails.
// Never shown as authoritative pricing.
const FALLBACK_PRICING = [
  { key: 'monthly',   label: 'Monthly',   amount: null, duration: 'Per month',   badge: '' },
  { key: 'quarterly', label: 'Quarterly', amount: null, duration: 'Per quarter', badge: '' },
  { key: 'yearly',    label: 'Yearly',    amount: null, duration: 'Per year',    badge: '' },
];

const landingStyles = `

  html { scroll-behavior: smooth; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .dc-public * { transition: none !important; animation: none !important; }
  }

  .dc-public {
    --dc-green:#16764a;
    --dc-green-dark:#10543c;
    --dc-mint:#eaf7f1;
    --dc-text:#172820;
    --dc-muted:#64756d;
    width:100%;
    color:var(--dc-text);
    background:#fff;
    font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,sans-serif;
    line-height:1.65;
    overflow-x:hidden;
  }
  .dc-public, .dc-public * { box-sizing:border-box; }
  .dc-public a { text-decoration:none; }
  .dc-public :focus-visible { outline:3px solid rgba(22,118,74,.35); outline-offset:2px; border-radius:6px; }

  .dc-header {
    position:sticky; top:0; z-index:50;
    width:100%; min-height:76px;
    display:flex; align-items:center; justify-content:space-between;
    gap:22px;
    padding:12px max(28px,calc((100vw - 1320px)/2));
    background:rgba(255,255,255,.97);
    backdrop-filter:blur(8px);
    border-bottom:1px solid #e8eee9;
    box-shadow:0 4px 18px rgba(20,60,40,.05);
  }
  .dc-brand { display:flex; align-items:center; gap:9px; color:var(--dc-green); font-size:22px; font-weight:800; white-space:nowrap; }
  .dc-brand-icon { font-size:27px; }
  .dc-nav { display:flex; align-items:center; justify-content:center; gap:clamp(9px,1.05vw,16px); }
  .dc-nav a, .dc-login { color:#40564b; font-size:13px; font-weight:650; white-space:nowrap; }
  .dc-nav a:hover, .dc-login:hover { color:var(--dc-green); }
  .dc-header-actions { display:flex; align-items:center; gap:14px; white-space:nowrap; }
  .dc-button {
    display:inline-flex; align-items:center; justify-content:center; gap:8px;
    min-height:46px; padding:12px 22px;
    border:1px solid var(--dc-green); border-radius:9px;
    background:var(--dc-green); color:#fff !important; font-weight:750;
    transition:transform .2s,background .2s; cursor:pointer;
  }
  .dc-button:hover { background:var(--dc-green-dark); transform:translateY(-1px); }
  .dc-button-small { min-height:40px; padding:9px 15px; font-size:13px; }
  .dc-button-outline { color:var(--dc-green) !important; background:transparent; }
  .dc-button-outline:hover { color:#fff !important; }
  .dc-button-trial { background:#fff; color:var(--dc-green) !important; border-color:#fff; }
  .dc-button-trial:hover { background:#f1f8f3; }
  .dc-menu-toggle { display:none; border:1px solid #dbe8df; border-radius:8px; background:#fff; color:var(--dc-green); padding:8px 12px; font-size:21px; cursor:pointer; }

  .dc-hero {
    width:100%; min-height:560px;
    display:grid; grid-template-columns:minmax(0,1.08fr) minmax(360px,.92fr);
    align-items:center; gap:clamp(32px,5vw,76px);
    padding:64px max(32px,calc((100vw - 1200px)/2)) 56px;
    background:linear-gradient(120deg,#f1faf5 0%,#e6f5ed 58%,#f8fcf9 100%);
  }
  .dc-hero-content { width:100%; max-width:620px; position:relative; z-index:2; }
  .dc-eyebrow { display:inline-block; color:var(--dc-green); font-size:11px; font-weight:850; letter-spacing:1.45px; }
  .dc-hero .dc-eyebrow { padding:8px 13px; border:1px solid #d4e9dc; border-radius:30px; background:rgba(255,255,255,.72); }
  .dc-hero h1 { max-width:660px; margin:18px 0 15px; color:#173f2e; font-size:clamp(42px,4.7vw,64px); line-height:1.08; letter-spacing:-1.9px; }
  .dc-hero h1 span { color:var(--dc-green); }
  .dc-hero h2 { margin:0 0 14px; color:#365848; font-size:clamp(19px,2vw,25px); line-height:1.35; font-weight:650; }
  .dc-hero p { max-width:560px; margin:0; color:var(--dc-muted); font-size:16px; line-height:1.8; }
  .dc-actions { display:flex; flex-wrap:wrap; gap:12px; margin-top:27px; }
  .dc-trust-points { display:flex; flex-wrap:wrap; gap:12px 18px; margin-top:24px; color:#426453; font-size:13px; font-weight:650; }
  .dc-stats { display:flex; flex-wrap:wrap; gap:22px; margin-top:26px; padding-top:22px; border-top:1px solid #d4e9dc; }
  .dc-stat b { display:block; font-size:22px; color:#173f2e; letter-spacing:-.4px; line-height:1.2; }
  .dc-stat span { font-size:12px; color:var(--dc-muted); }

  .dc-hero-visual { width:100%; min-height:390px; display:grid; place-items:center; position:relative; isolation:isolate; }
  .dc-hero-visual::before { content:""; position:absolute; width:min(370px,80%); aspect-ratio:1; border-radius:50%; background:radial-gradient(circle,#d7efdf 0 42%,#c5e6d1 43% 66%,rgba(197,230,209,0) 67%); z-index:-1; }
  .dc-hero-plate {
    width:clamp(245px,25vw,300px); aspect-ratio:1;
    display:grid; place-items:center; position:relative;
    border:13px solid #fff; border-radius:50%;
    background:
      radial-gradient(circle at 35% 34%,#f8d77a 0 12%,transparent 13%),
      radial-gradient(circle at 67% 35%,#e98d52 0 13%,transparent 14%),
      radial-gradient(circle at 38% 68%,#79a95e 0 16%,transparent 17%),
      radial-gradient(circle at 68% 68%,#d5a75e 0 15%,transparent 16%),
      radial-gradient(circle,#f5f0df 0 58%,#e5ddc8 59% 100%);
    box-shadow:0 25px 65px rgba(27,91,57,.18),inset 0 0 0 2px #e9e2d3;
  }
  .dc-hero-plate-center { width:100px; height:100px; display:grid; place-items:center; border-radius:50%; background:#fff; box-shadow:0 5px 20px rgba(35,75,48,.12); font-size:47px; }
  .dc-hero-plate-label { position:absolute; bottom:25px; left:50%; transform:translateX(-50%); padding:5px 13px; border-radius:20px; background:#fff; color:#41634f; font-size:11px; font-weight:800; white-space:nowrap; box-shadow:0 5px 15px rgba(35,75,48,.1); }
  .dc-hero-chip { position:absolute; display:flex; align-items:center; gap:8px; max-width:210px; padding:10px 13px; border:1px solid #e3eee6; border-radius:12px; background:rgba(255,255,255,.97); color:#365747; font-size:12px; font-weight:750; box-shadow:0 10px 28px rgba(27,75,48,.10); }
  .dc-hero-chip-one { top:30px; left:0; }
  .dc-hero-chip-two { top:100px; right:0; }
  .dc-hero-chip-three { bottom:18px; left:5px; }

  .dc-section { width:100%; padding:72px 28px; }
  .dc-soft { background:#f6faf7; }
  .dc-section-heading { width:100%; max-width:720px; margin:0 auto 36px; text-align:center; }
  .dc-section h2, .dc-intro h2, .dc-coach h2, .dc-final-cta h2 { margin:9px 0 12px; color:#173f2e; font-size:clamp(28px,3vw,39px); line-height:1.2; letter-spacing:-.6px; }
  .dc-section-heading p, .dc-intro > p { max-width:650px; margin:0 auto; color:var(--dc-muted); font-size:16px; line-height:1.8; }

  .dc-intro { max-width:none; padding:72px 28px; }
  .dc-intro-grid { width:100%; max-width:1160px; margin:0 auto; display:grid; grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr); gap:clamp(28px,4vw,56px); align-items:center; }
  .dc-intro-copy .dc-eyebrow { display:inline-block; }
  .dc-intro-copy h2 { text-align:left; margin:9px 0 12px; }
  .dc-intro-copy p { text-align:left; margin:0; max-width:520px; }
  .dc-benefits { display:flex; flex-wrap:wrap; gap:10px; margin-top:22px; }
  .dc-benefits span { padding:9px 14px; border:1px solid #e1eee5; border-radius:30px; background:#fff; color:#365b47; font-size:13px; font-weight:650; }
  .dc-intro-panel { padding:26px; border:1px solid #e3ece5; border-radius:20px; background:linear-gradient(150deg,#fff,#f3faf6); box-shadow:0 12px 34px rgba(24,55,38,.06); }
  .dc-intro-panel-row { display:flex; align-items:center; gap:14px; padding:13px 0; border-bottom:1px solid #edf3ee; }
  .dc-intro-panel-row:last-child { border-bottom:0; }
  .dc-intro-panel-icon { width:42px; height:42px; border-radius:12px; background:#e7f4eb; display:grid; place-items:center; font-size:20px; flex:0 0 auto; }
  .dc-intro-panel-row b { display:block; color:#1c3528; font-size:14px; }
  .dc-intro-panel-row span { color:var(--dc-muted); font-size:12px; }

  .dc-step-grid, .dc-feature-grid, .dc-education-grid { width:100%; max-width:1160px; margin:0 auto; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:20px; align-items:stretch; }
  .dc-step, .dc-feature, .dc-price-card, .dc-education-grid article { min-width:0; padding:26px; border:1px solid #e7eee9; border-radius:15px; background:#fff; box-shadow:0 7px 25px rgba(25,70,45,.05); }
  .dc-step { min-height:220px; display:flex; flex-direction:column; }
  .dc-step-number { display:inline-grid; place-items:center; width:43px; height:43px; border-radius:12px; background:var(--dc-mint); color:var(--dc-green); font-weight:800; flex:0 0 auto; }
  .dc-step-head { display:flex; align-items:center; }
  .dc-step-icon { margin-left:auto; font-size:22px; opacity:.75; }
  .dc-step h3, .dc-feature h3 { margin:16px 0 8px; color:#214b36; font-size:18px; line-height:1.35; }
  .dc-step p, .dc-feature p { margin:0; color:var(--dc-muted); font-size:14px; line-height:1.75; }
  .dc-step-outcome { margin-top:auto; padding-top:14px; color:var(--dc-green); font-size:12px; font-weight:750; }
  .dc-feature-icon { font-size:30px; }
  .dc-feature-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .dc-feature { min-height:200px; }

  .dc-goal-grid { width:100%; max-width:1100px; margin:0 auto; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
  .dc-goal { min-height:128px; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-start; gap:8px; padding:18px; border:1px solid #e2eee6; border-radius:14px; background:#fff; text-align:left; }
  .dc-goal b { font-size:15px; color:#214b36; }
  .dc-goal p { margin:0; font-size:12px; color:var(--dc-muted); }

  .dc-disclaimer, .dc-muted { color:var(--dc-muted); font-size:13px; line-height:1.7; }
  .dc-disclaimer { max-width:900px; margin:25px auto 0; text-align:center; }

  .dc-food-categories { width:100%; max-width:1000px; margin:0 auto; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; }
  .dc-food-card { display:flex; flex-direction:column; gap:4px; padding:18px; border:1px solid #e1eee5; border-radius:14px; background:#fff; min-height:96px; }
  .dc-food-card b { color:#214b36; font-size:14px; }
  .dc-food-card span { color:var(--dc-muted); font-size:12px; }

  .dc-section.dc-coach { width:calc(100% - 56px); max-width:1160px; margin:34px auto; padding:48px 56px; display:grid; grid-template-columns:minmax(0,1fr) 150px; align-items:center; gap:32px; border-radius:20px; background:#eaf7f1; }
  .dc-coach > div:first-child { min-width:0; max-width:760px; }
  .dc-coach p { margin:0 0 12px; color:var(--dc-muted); line-height:1.8; }
  .dc-coach-icon { width:125px; height:125px; display:grid; place-items:center; border-radius:50%; background:#fff; font-size:65px; }
  .dc-prompt-chips { display:flex; flex-wrap:wrap; justify-content:center; gap:10px; max-width:820px; margin:0 auto; }
  .dc-prompt-chips span { padding:10px 16px; border:1px solid #e1eee5; border-radius:30px; background:#fff; color:#365b47; font-size:13px; font-weight:650; }

  .dc-expert-grid { width:100%; max-width:1000px; margin:0 auto; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
  .dc-expert-note { width:100%; padding:28px 32px; display:flex; align-items:flex-start; gap:18px; border:1px solid #e2eee6; border-radius:14px; background:#fff; }
  .dc-expert-note > span { flex:0 0 auto; font-size:35px; }
  .dc-expert-note strong { color:var(--dc-green); }
  .dc-expert-note p { margin:6px 0 0; color:var(--dc-muted); line-height:1.7; }

  .dc-price-grid { width:100%; max-width:980px; margin:0 auto; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:22px; align-items:stretch; }
  .dc-price-card { min-height:250px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:9px; padding:30px; text-align:center; position:relative; }
  .dc-price-card h3 { margin:0; color:#355844; font-size:19px; }
  .dc-price-card > strong { color:var(--dc-green); font-size:36px; line-height:1.2; }
  .dc-price-card > span { color:var(--dc-muted); font-size:13px; }
  .dc-price-badge { position:absolute; top:14px; right:14px; background:var(--dc-green); color:#fff; font-size:10px; font-weight:800; padding:3px 9px; border-radius:999px; }
  .dc-price-button { width:100%; margin-top:13px; }
  .dc-center { text-align:center; margin:20px auto 0; }

  .dc-education-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .dc-education-grid article { min-height:76px; display:flex; align-items:center; gap:12px; }
  .dc-education-grid article span { color:var(--dc-green); }

  .dc-faq-list { width:100%; max-width:900px; margin:0 auto; }
  .dc-faq-list details { margin:10px 0; padding:19px 22px; border:1px solid #e4ece6; border-radius:10px; background:#fff; }
  .dc-faq-list summary { color:#254b36; font-weight:700; cursor:pointer; }
  .dc-faq-list details p { margin:10px 0 0; color:var(--dc-muted); line-height:1.7; }

  .dc-final-cta { padding:72px 24px; background:var(--dc-green); color:#fff; text-align:center; }
  .dc-final-cta h2 { max-width:800px; margin:0 auto 12px; color:#fff; }
  .dc-final-cta p { max-width:650px; margin:0 auto; color:#e2f2e8; }
  .dc-cta-button { margin-top:18px; border-color:#fff; background:#fff; color:var(--dc-green) !important; }
  .dc-cta-reassure { display:flex; flex-wrap:wrap; justify-content:center; gap:10px; margin-top:18px; }
  .dc-cta-reassure span { padding:9px 14px; border:1px solid rgba(255,255,255,.25); border-radius:30px; background:rgba(255,255,255,.12); color:#fff; font-size:13px; font-weight:650; }

  .dc-footer { display:grid; grid-template-columns:minmax(220px,.8fr) minmax(0,1.8fr); gap:25px; padding:42px max(28px,calc((100vw - 1160px)/2)); background:#123d2c; color:#fff; }
  .dc-footer h2 { margin:0; color:#fff; }
  .dc-footer p { color:#c8ddd0; }
  .dc-footer-links { display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:16px 24px; }
  .dc-footer-links a { color:#e2f0e7; font-size:13px; }
  .dc-footer-copy { grid-column:1/-1; margin:0; padding-top:15px; border-top:1px solid rgba(255,255,255,.18); font-size:12px; }

  @media (max-width:1100px) {
    .dc-header { padding:14px 28px; flex-wrap:wrap; }
    .dc-menu-toggle { display:block; margin-left:auto; }
    .dc-header-actions { margin-left:0; }
    .dc-nav { display:none; order:4; flex:0 0 100%; align-items:stretch; flex-direction:column; gap:0; padding:8px 0; }
    .dc-nav.dc-nav-open { display:flex; }
    .dc-nav a { padding:11px 8px; border-top:1px solid #edf2ee; font-size:14px; }
    .dc-hero { min-height:unset; grid-template-columns:1fr; padding:64px 36px; text-align:center; }
    .dc-hero-content { margin:0 auto; }
    .dc-hero p { margin-left:auto; margin-right:auto; }
    .dc-actions, .dc-trust-points, .dc-stats { justify-content:center; }
    .dc-hero-visual { min-height:340px; }
    .dc-hero-chip-one { top:8px; left:0; }
    .dc-hero-chip-two { top:70px; right:0; }
    .dc-hero-chip-three { bottom:8px; left:0; }
    .dc-section { padding:64px 28px; }
    .dc-step-grid, .dc-feature-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .dc-goal-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .dc-food-categories { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .dc-intro-grid { grid-template-columns:1fr; }
    .dc-intro-copy h2, .dc-intro-copy p { text-align:center; margin-left:auto; margin-right:auto; }
    .dc-intro-copy .dc-eyebrow { display:block; text-align:center; }
    .dc-benefits { justify-content:center; }
    .dc-section.dc-coach { width:calc(100% - 56px); padding:38px; }
  }
  @media (max-width:760px) {
    .dc-header { gap:12px; padding:12px 16px; }
    .dc-header-actions { gap:9px; }
    .dc-login { font-size:12px; }
    .dc-button-small { padding:9px 12px; }
    .dc-section, .dc-intro { padding:54px 18px; }
    .dc-section-heading { margin-bottom:28px; }
    .dc-step-grid, .dc-feature-grid, .dc-education-grid { grid-template-columns:1fr; gap:14px; }
    .dc-step, .dc-feature { min-height:unset; padding:23px; }
    .dc-goal-grid { grid-template-columns:1fr; }
    .dc-food-categories { grid-template-columns:1fr; }
    .dc-price-grid { grid-template-columns:1fr; max-width:420px; }
    .dc-section.dc-coach { width:calc(100% - 32px); margin:20px auto; padding:30px 22px; grid-template-columns:1fr; text-align:center; }
    .dc-coach-icon { margin:0 auto; }
    .dc-expert-grid { grid-template-columns:1fr; }
    .dc-expert-note { padding:22px; }
    .dc-footer { grid-template-columns:1fr; padding:32px 20px; }
    .dc-footer-links { justify-content:flex-start; }
    .dc-footer-copy { grid-column:auto; }
  }
  @media (max-width:460px) {
    .dc-hero { padding:48px 18px; }
    .dc-hero h1 { font-size:38px; letter-spacing:-1px; }
    .dc-hero-visual { min-height:290px; }
    .dc-hero-visual::before { width:280px; }
    .dc-hero-plate { width:235px; }
    .dc-hero-chip { max-width:175px; padding:8px 10px; font-size:10px; }
    .dc-hero-chip-one { top:4px; left:-4px; }
    .dc-hero-chip-two { top:65px; right:-4px; }
    .dc-hero-chip-three { bottom:0; left:0; }
    .dc-actions { flex-direction:column; }
    .dc-actions .dc-button { width:100%; }
  }

`;

const sections = [
  { title: 'Personalised AI Meal Plans', desc: 'Meal suggestions based on your profile, preferences and goals.', icon: '🗓️' },
  { title: 'Indian Food & Recipes', desc: 'Explore everyday Indian meals, ingredients and recipes.', icon: '🥗' },
  { title: 'Smart Grocery List', desc: 'Organise ingredients and quantities from your meal plan.', icon: '🛒' },
  { title: 'Food Explorer', desc: 'Discover foods and their verified nutrition information.', icon: '🔎' },
  { title: 'AI Nutrition Coach', desc: 'Understand nutrition and explore food alternatives.', icon: '🤖' },
  { title: 'Progress Tracking', desc: 'Track your daily meal habits and progress privately.', icon: '📈' },
];

const goals = [
  { title: 'Diabetes', desc: 'Meal planning support subject to safety screening.' },
  { title: 'Thyroid', desc: 'Meal planning support subject to safety screening.' },
  { title: 'PCOS / PCOD', desc: 'Meal planning support subject to safety screening.' },
  { title: 'Weight Management', desc: 'Meal planning support subject to safety screening.' },
  { title: 'Hypertension', desc: 'Meal planning support subject to safety screening.' },
];

const steps = [
  ['01', 'Create your profile', 'Tell us about your food preferences, lifestyle and health goals.', 'Profile saved', '📝'],
  ['02', 'Complete safety screening', 'Your profile is checked for suitability before automated planning.', 'Safety checked', '🛡️'],
  ['03', 'Get your meal plan', 'Explore personalised meal suggestions and recipes.', 'Plan ready', '🥗'],
  ['04', 'Track your journey', 'Use your private dashboard to follow meals and monitor habits.', 'Habits tracked', '📈'],
];

const foodCategories = [
  ['🍚 Breakfast', 'Everyday Indian mornings'],
  ['🥘 Lunch', 'Balanced midday meals'],
  ['🍲 Dinner', 'Lighter evening plates'],
  ['🥜 Healthy Snacks', 'Smart between-meal choices'],
  ['🥦 Vegetarian', 'Plant-forward options'],
  ['🥚 Eggetarian', 'Egg-based protein'],
  ['🌶️ Regional Food', 'Local favourites'],
  ['📖 Recipes', 'Simple home cooking'],
];

const faqs = [
  ['What is DietCare?', 'DietCare is an AI-powered personalised Indian meal-planning platform.'],
  ['Can I choose my food preferences?', 'DietCare is designed to consider food preferences, lifestyle, region and budget.'],
  ['Does DietCare treat medical conditions?', 'No. DietCare provides nutrition-planning support and does not diagnose or treat medical conditions.'],
  ['Are dietitian consultations available?', 'Consultation services are shown when verified professionals and booking services are available.'],
  ['How do I start?', 'Create an account, complete your profile and follow the available safety-screening process.'],
  ['What memberships are available?', 'Monthly, quarterly and yearly membership options are displayed subject to current availability and entitlements.'],
];

export default function DietCareLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState('');
  const [trialConfig, setTrialConfig] = useState(null);
  const user = useMemo(() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } }, []);
  const isLoggedIn = Boolean(user?.name || user?.email || user?.role);
    const navigate = useNavigate();
  const [membership, setMembership] = useState(null);
  const [checkingMembership, setCheckingMembership] = useState(isLoggedIn);

    useEffect(() => {
    if (!isLoggedIn) { setCheckingMembership(false); return; }
    let alive = true;
    let attempt = 0;
    const run = async () => {
      attempt += 1;
      try {
        const r = await getDietCareMembership();
        if (alive) setMembership(r?.data?.data || null);
        if (alive) setCheckingMembership(false);
      } catch (e) {
        if (!alive) return;
        if (attempt < 3) setTimeout(() => { if (alive) run(); }, 2500);
        else setCheckingMembership(false);
      }
    };
    run();
    return () => { alive = false; };
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn || checkingMembership) return;
    const active = membership && ['active', 'trial'].includes(membership.status)
      && (!membership.expiresAt || new Date(membership.expiresAt) >= new Date());
    if (active) navigate('/dietcare/dashboard', { replace: true });
  }, [isLoggedIn, checkingMembership, membership, navigate]);

    useEffect(() => {
    let alive = true;
    let attempt = 0;

    const run = async () => {
      attempt += 1;
      try {
        const r = await getDietCarePlans();
        const list = r?.data?.data ?? r?.data ?? [];
        if (!alive) return;
        setTrialConfig(r?.data?.trial || null);
        const normalised = (Array.isArray(list) ? list : [])
          .filter(p => p && p.active !== false)
          .map(p => ({
            key: p.key || p.code || p.plan || String(p._id || ''),
            label: p.label || p.name || (p.plan ? p.plan[0].toUpperCase() + p.plan.slice(1) : 'Plan'),
            amount: Number(p.amount ?? p.price ?? 0),
            duration: p.duration || p.billingLabel || (p.interval ? `Per ${p.interval}` : ''),
            badge: p.badge || p.tag || '',
          }))
          .filter(p => p.key && Number.isFinite(p.amount) && p.amount > 0);
        setPlans(normalised);
        setPlansError('');
        if (normalised.length === 0) setPlansError('Membership plans are not configured yet.');
        setPlansLoading(false);
      } catch (e) {
        if (!alive) return;
        if (attempt < 3) {
          setTimeout(() => { if (alive) run(); }, 2500);
        } else {
          setPlansError(e?.response?.data?.message || 'Could not load membership plans.');
          setPlansLoading(false);
        }
      }
    };

    run();
    return () => { alive = false; };
  }, []);

  return (
    <main className="dc-public" lang="en-IN">
      <style>{landingStyles}</style>
      <header className="dc-header">
        <a href="#home" className="dc-brand">
          <span className="dc-brand-icon" aria-hidden="true">🌿</span>
          <span>DietCare</span>
        </a>

        <button
          type="button"
          className="dc-menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(open => !open)}
        >
          {menuOpen ? '×' : '☰'}
        </button>

        <nav className={`dc-nav ${menuOpen ? 'dc-nav-open' : ''}`} aria-label="Main navigation">
          <a onClick={() => setMenuOpen(false)} href="#home">Home</a>
          <a onClick={() => setMenuOpen(false)} href="#how-it-works">How It Works</a>
          <a onClick={() => setMenuOpen(false)} href="#features">Features</a>
          <a onClick={() => setMenuOpen(false)} href="#goals">Health Goals</a>
          <a onClick={() => setMenuOpen(false)} href="#recipes">Food & Recipes</a>
          <a onClick={() => setMenuOpen(false)} href="#experts">Experts</a>
          <a onClick={() => setMenuOpen(false)} href="#membership">Membership</a>
          <a onClick={() => setMenuOpen(false)} href="#faq">FAQ</a>
        </nav>

        <div className="dc-header-actions">
          {isLoggedIn ? (
              <Link to="/dietcare/dashboard" onClick={() => setMenuOpen(false)} className="dc-button dc-button-small">
              My DietCare Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="dc-login">Login</Link>
                   <Link to="/login" onClick={() => setMenuOpen(false)} className="dc-button dc-button-small">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      <section className="dc-hero" id="home">
        <div className="dc-hero-content">
          <span className="dc-eyebrow">AI-POWERED PERSONAL NUTRITION</span>
          <h1>Eat Better. <span>Live Healthier.</span> Every Day.</h1>
          <h2>Your personalised Indian food and nutrition companion</h2>
          <p>
            Explore meal ideas shaped around your health goals, food preferences,
            daily routine, regional tastes and budget.
          </p>
          <div className="dc-actions">
           <Link to="/login" onClick={() => setMenuOpen(false)} className="dc-button" data-cta="hero-register">Create My Meal Plan →</Link>
            <Link to={trialConfig?.enabled ? '/login?trial=1' : '/login'} onClick={() => setMenuOpen(false)} className="dc-button dc-button-trial" data-cta="hero-trial">{trialConfig?.enabled ? `Start ${trialConfig.durationDays}-day free trial` : 'Create your account'}</Link>
          </div>
          <div className="dc-trust-points">
            <span>✓ Indian food focused</span>
            <span>✓ Personalised planning</span>
            <span>✓ Safety screening first</span>
          </div>
          <div className="dc-stats">
            <div className="dc-stat"><b>{trialConfig?.enabled ? `${trialConfig.durationDays}-day` : 'Flexible'}</b><span>{trialConfig?.enabled ? 'Free trial' : 'Membership'}</span></div>
            <div className="dc-stat"><b>Indian</b><span>Food-first planning</span></div>
            <div className="dc-stat"><b>Safety</b><span>Screened before planning</span></div>
          </div>
        </div>

        <div className="dc-hero-visual" aria-label="Illustration of a balanced Indian meal">
          <div className="dc-hero-chip dc-hero-chip-one">🌾 Indian food choices</div>
          <div className="dc-hero-chip dc-hero-chip-two">🥬 Everyday ingredients</div>
          <div className="dc-hero-plate">
            <div className="dc-hero-plate-center" aria-hidden="true">🥗</div>
            <span className="dc-hero-plate-label">A plate shaped around you</span>
          </div>
          <div className="dc-hero-chip dc-hero-chip-three">✨ Your routine. Your preferences.</div>
        </div>
      </section>

      <section className="dc-section dc-intro">
        <div className="dc-intro-grid">
          <div className="dc-intro-copy">
            <span className="dc-eyebrow">WELCOME TO DIETCARE</span>
            <h2>Nutrition that understands your lifestyle.</h2>
            <p>
              DietCare combines AI-powered meal planning with Indian food
              preferences and a personalised approach to everyday nutrition.
            </p>
            <div className="dc-benefits">
              <span>🧠 AI-powered planning</span>
              <span>🍲 Indian food choices</span>
              <span>💰 Budget-conscious meals</span>
              <span>👩‍⚕️ Professional review when required</span>
            </div>
          </div>
          <div className="dc-intro-panel" aria-label="What DietCare does">
            {[
              ['🗓️', 'Personalised meal calendar', 'Breakfast to dinner, shaped around your profile.'],
              ['🛡️', 'Safety screening first', 'Some conditions require professional review.'],
              ['🛒', 'Smart grocery list', 'Ingredients compiled from your plan.'],
              ['📈', 'Private progress tracking', 'Daily check-ins and trends.'],
            ].map(([icon, title, desc]) => (
              <div className="dc-intro-panel-row" key={title}>
                <div className="dc-intro-panel-icon" aria-hidden="true">{icon}</div>
                <div><b>{title}</b><span>{desc}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dc-section dc-soft" id="how-it-works">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">YOUR JOURNEY</span>
          <h2>How DietCare Works</h2>
          <p>Four simple steps to begin your nutrition journey.</p>
        </div>
        <div className="dc-step-grid">
          {steps.map(([number, title, desc, outcome, icon]) => (
            <article className="dc-step" key={number}>
              <div className="dc-step-head">
                <span className="dc-step-number">{number}</span>
                <span className="dc-step-icon" aria-hidden="true">{icon}</span>
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
              <div className="dc-step-outcome">{outcome} →</div>
            </article>
          ))}
        </div>
      </section>

      <section className="dc-section" id="features">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">THE DIETCARE ECOSYSTEM</span>
          <h2>Everything You Need in One Place</h2>
          <p>Explore the tools available through your private account.</p>
        </div>
        <div className="dc-feature-grid">
          {sections.map(item => (
            <article className="dc-feature" key={item.title}>
              <span className="dc-feature-icon" aria-hidden="true">{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="dc-section dc-soft" id="goals">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">PERSONALISED NUTRITION</span>
          <h2>Nutrition Goals We Support</h2>
          <p>
            Food planning for selected health and lifestyle goals,
            subject to individual suitability and safety screening.
          </p>
        </div>
        <div className="dc-goal-grid">
          {goals.map(goal => (
            <div className="dc-goal" key={goal.title}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: 'var(--dc-green)', fontWeight: 800 }}>✓</span>
                <b>{goal.title}</b>
              </div>
              <p>{goal.desc}</p>
            </div>
          ))}
        </div>
        <p className="dc-disclaimer">
          DietCare does not diagnose, treat or cure medical conditions.
          Medical care and qualified professional guidance may be necessary.
        </p>
      </section>

      <section className="dc-section" id="recipes">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">INDIAN FOOD CULTURE</span>
          <h2>Discover Healthy Indian Food</h2>
          <p>Explore everyday meal ideas across Indian food traditions.</p>
        </div>
        <div className="dc-food-categories">
          {foodCategories.map(([title, desc]) => (
            <div key={title} className="dc-food-card">
              <b>{title}</b>
              <span>{desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="dc-section dc-coach">
        <div>
          <span className="dc-eyebrow">SMART NUTRITION EDUCATION</span>
          <h2>AI Nutrition Coach</h2>
          <p>
            Understand nutrition, explore food alternatives and learn
            more about your meal choices through DietCare.
          </p>
          <p className="dc-muted">
            Interactive coaching availability depends on the connected service.
            It does not replace medical advice.
          </p>
        </div>
        <div className="dc-coach-icon" aria-hidden="true">🤖</div>
      </section>

      <section className="dc-section dc-soft" style={{ paddingTop: 0 }} aria-label="Example coach questions">
        <div className="dc-section-heading" style={{ marginBottom: 18 }}>
          <span className="dc-eyebrow">EXAMPLE QUESTIONS</span>
          <h2 style={{ fontSize: 'clamp(22px,2.4vw,30px)' }}>What you can ask the coach</h2>
        </div>
        <div className="dc-prompt-chips">
          {['Good breakfast for PCOS?', 'Low-cost protein sources', 'Swap for rice?', 'Hydration tips'].map(q => (
            <span key={q}>💬 {q}</span>
          ))}
        </div>
      </section>

      <section className="dc-section dc-soft" id="experts">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">HUMAN EXPERTISE</span>
          <h2>Professional Nutrition Support</h2>
          <p>
            Additional guidance from verified dietitians and nutritionists
            when professional services are available.
          </p>
        </div>
        <div className="dc-expert-grid">
          <div className="dc-expert-note">
            <span aria-hidden="true">👩‍⚕️</span>
            <div>
              <strong>Dietitian review</strong>
              <p>Qualified dietitian review for plans that need professional sign-off.</p>
            </div>
          </div>
          <div className="dc-expert-note">
            <span aria-hidden="true">🥼</span>
            <div>
              <strong>Nutritionist support</strong>
              <p>Nutrition education and healthy-eating guidance when available.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="dc-section" id="membership">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">MEMBERSHIP</span>
          <h2>Simple Membership Plans</h2>
          <p>Choose an available membership to access its supported features.</p>
        </div>

        {plansLoading ? (
          <div className="dc-price-grid" aria-busy="true">
            {FALLBACK_PRICING.map(p => (
              <article className="dc-price-card" key={p.key}>
                <h3>{p.label}</h3>
                <strong style={{ opacity: .35 }}>₹—</strong>
                <span>{p.duration}</span>
                <span className="dc-button dc-price-button" style={{ opacity: .5, pointerEvents: 'none' }}>
                  Loading…
                </span>
              </article>
            ))}
          </div>
        ) : plans.length > 0 ? (
          <div className="dc-price-grid">
            {plans.map(p => (
              <article className="dc-price-card" key={p.key}>
                {p.badge && <span className="dc-price-badge">{p.badge}</span>}
                <h3>{p.label}</h3>
                <strong>₹{p.amount.toLocaleString('en-IN')}</strong>
                <span>{p.duration}</span>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="dc-button dc-price-button">
                  Get Started
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="dc-expert-note" role="status" style={{ maxWidth: 640, margin: '0 auto' }}>
            <span aria-hidden="true">ℹ️</span>
            <div>
              <strong>Membership plans are being updated</strong>
              <p>{plansError || 'Please check back shortly or contact support for current pricing.'}</p>
            </div>
          </div>
        )}

        <p className="dc-muted dc-center">
          Membership benefits, trial eligibility and duration are subject
          to the actual account entitlements and terms.
        </p>
      </section>

      <section className="dc-section dc-soft">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">LEARN & DISCOVER</span>
          <h2>Nutrition Education</h2>
          <p>Practical knowledge for everyday food choices.</p>
        </div>
        <div className="dc-education-grid">
          {[
            'Healthy Indian cooking',
            'Understanding food labels',
            'Balanced meals and portions',
            'Everyday nutrition education',
          ].map(item => (
            <article key={item}>
              <span aria-hidden="true">▶</span>
              <strong>{item}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="dc-section" id="faq">
        <div className="dc-section-heading">
          <span className="dc-eyebrow">HELP CENTRE</span>
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="dc-faq-list">
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="dc-final-cta">
        <h2>Your Journey Towards Better Nutrition Starts Here.</h2>
        <p>Create your DietCare account and explore personalised meal planning.</p>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="dc-button dc-cta-button" data-cta="final-register">
          Get Started →
        </Link>
        <div className="dc-cta-reassure">
          <span>No card required for trial</span>
          <span>Cancel anytime</span>
          {trialConfig?.enabled && <span>{trialConfig.durationDays}-day free trial</span>}
        </div>
      </section>

      <footer className="dc-footer">
        <div>
          <h2>🌿 DietCare</h2>
          <p>A HospitalHub nutrition platform.</p>
        </div>
        <div className="dc-footer-links">
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/nutrition-disclaimer">Nutrition Disclaimer</Link>
          <Link to="/refund-policy">Refund Policy</Link>
        </div>
        <p className="dc-footer-copy">
          © {new Date().getFullYear()} DietCare. All rights reserved.
        </p>
      </footer>
    </main>
  );
}