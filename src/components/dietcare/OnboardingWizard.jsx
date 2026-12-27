import React, { useState } from 'react';

const conditionList = [
  'Diabetes', 'Hypertension', 'PCOS PCOD', 'Thyroid',
  'High Cholesterol', 'Fatty Liver', 'Heart Disease',
  'Kidney Disease', 'Gut Health', 'Arthritis',
  'Weight Management', 'General Wellness'
];

const S = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(16,47,37,.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 16, zIndex: 1000, backdropFilter: 'blur(4px)'
  },
  modal: {
    background: '#fff', borderRadius: 24, width: '100%', maxWidth: 640,
    maxHeight: '92vh', overflowY: 'auto', padding: 'clamp(20px,3vw,32px)',
    boxShadow: '0 30px 80px rgba(0,0,0,.25)'
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  stepDots: { display: 'flex', gap: 6 },
  dot: (active, done) => ({
    width: active ? 24 : 8, height: 8, borderRadius: 999,
    background: done ? '#16764a' : active ? '#16764a' : '#d6e2da',
    transition: 'all .3s ease'
  }),
  title: { fontSize: 24, fontWeight: 800, margin: '8px 0 6px', color: '#102f25' },
  subtitle: { color: '#718078', fontSize: 14, marginBottom: 20, lineHeight: 1.5 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,180px),1fr))', gap: 14 },
  label: { display: 'block', fontWeight: 650, fontSize: 13, marginBottom: 14 },
  input: { width: '100%', boxSizing: 'border-box', padding: 12, border: '1px solid #dce5de', borderRadius: 10, marginTop: 7, fontSize: 14, background: '#fff' },
  chip: (on) => ({
    border: '1px solid ' + (on ? '#0f766e' : '#d8e3db'), borderRadius: 999, padding: '8px 14px',
    cursor: 'pointer', fontSize: 13, background: on ? '#ccfbf1' : '#f7faf8',
    color: on ? '#0f766e' : '#333', fontWeight: on ? 700 : 400
  }),
  footer: { display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 24 },
  btn: { border: 0, borderRadius: 12, padding: '12px 20px', fontWeight: 750, cursor: 'pointer', fontSize: 14 },
  btnPrimary: { background: '#16764a', color: '#fff' },
  btnGhost: { background: '#eef3ef', color: '#315747' },
  btnSkip: { background: 'transparent', color: '#718078', textDecoration: 'underline', padding: '12px 8px' }
};

export default function OnboardingWizard({ profile, onUpdate, onComplete, onCancel, loading }) {
  const [step, setStep] = useState(0);
  const steps = ['Basics', 'Health', 'Preferences', 'Safety'];

  const next = () => setStep(s => Math.min(s + 1, steps.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  const selectedConditions = Array.isArray(profile.conditions) ? profile.conditions : [];
  const toggleCondition = (c) => onUpdate('conditions',
    selectedConditions.includes(c) ? selectedConditions.filter(x => x !== c) : [...selectedConditions, c]
  );

  const canProceed = () => {
    if (step === 0) {
      const age = Number(profile.age);
      const height = Number(profile.heightCm);
      const weight = Number(profile.weightKg);
      return Number.isInteger(age) && age >= 18 && age <= 120 &&
        Number.isFinite(height) && height >= 100 && height <= 250 &&
        Number.isFinite(weight) && weight >= 20 && weight <= 400;
    }
    if (step === 3) return Boolean(profile.disclaimerAcceptedAt);
    return true;
  };

  const finish = () => {
    if (!profile.disclaimerAcceptedAt) return;
    onComplete();
  };

  return (
    <div style={S.overlay} role="dialog" aria-modal="true" aria-label="Nutrition profile setup">
      <div style={S.modal}>
        <div style={S.header}>
          <div style={S.stepDots}>
            {steps.map((_, i) => <div key={i} style={S.dot(i === step, i < step)} />)}
          </div>
          <button onClick={onCancel} aria-label="Close" style={{ border: 0, background: 'transparent', fontSize: 20, cursor: 'pointer', color: '#718078' }}>✕</button>
        </div>

        <div style={{ fontSize: 12, color: '#16764a', fontWeight: 700, letterSpacing: 1 }}>
          STEP {step + 1} OF {steps.length} · {steps[step].toUpperCase()}
        </div>

        {step === 0 && (
          <>
            <h2 style={S.title}>Let's get to know you</h2>
            <p style={S.subtitle}>We use these to calculate your calorie and macro targets. Nothing is shared without your consent.</p>
            <div style={S.grid}>
              <label style={S.label}>Age
                <input style={S.input} type="number" min="18" max="120" value={profile.age} onChange={e => onUpdate('age', e.target.value)} placeholder="e.g. 32" />
              </label>
              <label style={S.label}>Sex
                <select style={S.input} value={profile.sex} onChange={e => onUpdate('sex', e.target.value)}>
                  <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </label>
              <label style={S.label}>Height (cm)
                <input style={S.input} type="number" min="100" max="250" value={profile.heightCm} onChange={e => onUpdate('heightCm', e.target.value)} placeholder="e.g. 170" />
              </label>
              <label style={S.label}>Current weight (kg)
                <input style={S.input} type="number" min="20" max="400" step="0.1" value={profile.weightKg} onChange={e => onUpdate('weightKg', e.target.value)} placeholder="e.g. 72.5" />
              </label>
            </div>
            <p style={{ fontSize: 12, color: '#718078', marginTop: 8 }}>
              Height in centimeters — 170 cm ≈ 5'7". We'll show your BMI next.
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <h2 style={S.title}>Your health focus</h2>
            <p style={S.subtitle}>Pick what matters to you. We'll adjust your plan and flag anything that needs a professional's eyes.</p>
            <label style={S.label}>Primary goal
              <select style={S.input} value={profile.goal} onChange={e => onUpdate('goal', e.target.value)}>
                <option value="general_wellness">General wellness</option>
                <option value="weight_loss">Weight loss</option>
                <option value="weight_gain">Weight gain</option>
                <option value="weight_maintenance">Weight maintenance</option>
                <option value="cholesterol">Cholesterol</option>
                <option value="fitness">Fitness</option>
                <option value="disease_management">Health condition nutrition</option>
              </select>
            </label>
            <div style={{ fontWeight: 650, fontSize: 13, marginBottom: 10 }}>Conditions (select all that apply)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {conditionList.map(c => (
                <button key={c} type="button" onClick={() => toggleCondition(c)} style={S.chip(selectedConditions.includes(c))}>
                  {selectedConditions.includes(c) ? '✓ ' : ''}{c}
                </button>
              ))}
            </div>
            <label style={{ ...S.label, marginTop: 18 }}>Other conditions (comma separated)
              <input style={S.input} value={profile._otherConditions || ''} onChange={e => onUpdate('_otherConditions', e.target.value)} placeholder="e.g. anaemia, lactose intolerance" />
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={S.title}>Food you love (and don't)</h2>
            <p style={S.subtitle}>The more we know, the fewer "I don't eat that" moments in your plan.</p>
            <div style={S.grid}>
              <label style={S.label}>Food preference
                <select style={S.input} value={profile.foodPreference} onChange={e => onUpdate('foodPreference', e.target.value)}>
                  <option value="no_preference">No preference</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="non_vegetarian">Non-vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </label>
              <label style={S.label}>Region
                <input style={S.input} value={profile.region} onChange={e => onUpdate('region', e.target.value)} placeholder="e.g. Maharashtra" />
              </label>
              <label style={S.label}>Daily food budget (₹)
                <input style={S.input} type="number" min="50" step="10" value={profile.budgetPerDay} onChange={e => onUpdate('budgetPerDay', e.target.value)} />
              </label>
              <label style={S.label}>Cooking availability
                <select style={S.input} value={profile.cookingAvailability} onChange={e => onUpdate('cookingAvailability', e.target.value)}>
                  <option value="low">Low — minimal cooking</option>
                  <option value="medium">Medium — some cooking</option>
                  <option value="high">High — I enjoy cooking</option>
                </select>
              </label>
            </div>
            <label style={S.label}>Preferred cuisines
              <input style={S.input} value={(profile.preferredCuisines || []).join(', ')} onChange={e => onUpdate('preferredCuisines', e.target.value.split(',').map(x => x.trim()).filter(Boolean))} placeholder="e.g. Maharashtrian, South Indian" />
            </label>
            <label style={S.label}>Allergies
              <input style={S.input} value={(profile.allergies || []).join(', ')} onChange={e => onUpdate('allergies', e.target.value.split(',').map(x => x.trim()).filter(Boolean))} placeholder="e.g. peanuts, shellfish" />
            </label>
            <label style={S.label}>Foods you dislike
              <input style={S.input} value={(profile.dislikes || []).join(', ')} onChange={e => onUpdate('dislikes', e.target.value.split(',').map(x => x.trim()).filter(Boolean))} placeholder="e.g. bitter gourd, mushrooms" />
            </label>
          </>
        )}

        {step === 3 && (
          <>
            <h2 style={S.title}>One last thing</h2>
            <p style={S.subtitle}>DietCare gives nutrition guidance. It does not diagnose, prescribe or replace your doctor.</p>
            <label style={{ display: 'flex', gap: 12, padding: 16, background: '#f0fdfa', borderRadius: 12, fontSize: 14, lineHeight: 1.5, cursor: 'pointer', border: '1px solid #ccfbf1' }}>
              <input type="checkbox" checked={!!profile.disclaimerAcceptedAt} onChange={e => onUpdate('disclaimerAcceptedAt', e.target.checked ? new Date().toISOString() : null)} style={{ marginTop: 3, width: 18, height: 18 }} />
              <span>
                <b>I understand</b> — DietCare provides general nutrition guidance and does not diagnose, prescribe or replace medical care. For medical conditions, I will consult my doctor.
              </span>
            </label>
            <label style={{ display: 'flex', gap: 12, marginTop: 14, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={!!profile.productRecommendations} onChange={e => onUpdate('productRecommendations', e.target.checked)} />
              Show optional product recommendations (clearly marked as sponsored, never mixed into my nutrition plan)
            </label>
          </>
        )}

        <div style={S.footer}>
          {step > 0 ? (
            <button style={{ ...S.btn, ...S.btnGhost }} onClick={back} disabled={loading}>← Back</button>
          ) : (
            <button style={{ ...S.btn, ...S.btnSkip }} onClick={onCancel}>Skip for now</button>
          )}
          {step < steps.length - 1 ? (
            <button style={{ ...S.btn, ...S.btnPrimary, opacity: canProceed() ? 1 : .5 }} onClick={next} disabled={!canProceed()}>
              Continue →
            </button>
          ) : (
            <button style={{ ...S.btn, ...S.btnPrimary, opacity: canProceed() && !loading ? 1 : .5 }} onClick={finish} disabled={!canProceed() || loading}>
              {loading ? 'Building your plan…' : 'Generate my plan 🎉'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}