import React from 'react';

const S = {
  wrap: { background: 'rgba(255,255,255,.94)', border: '1px solid #e4ece6', borderRadius: 22, padding: 24, marginTop: 24, boxShadow: '0 10px 30px rgba(24,55,38,.055)' },
  badge: { display: 'inline-block', background: '#e6f5eb', color: '#17623e', fontSize: 11, fontWeight: 800, letterSpacing: 1, padding: '4px 10px', borderRadius: 999, marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 800, margin: '0 0 6px', color: '#102f25' },
  sub: { color: '#718078', fontSize: 14, marginBottom: 18, lineHeight: 1.5 },
  dayGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 14 },
  dayCard: { border: '1px solid #e4ece6', borderRadius: 16, padding: 16, background: '#fff' },
  dayTitle: { fontSize: 13, fontWeight: 800, color: '#17623e', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 },
  meal: { display: 'flex', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderBottom: '1px dashed #eef2ee', fontSize: 13 },
  mealName: { fontWeight: 650, color: '#17251e' },
  mealTime: { color: '#718078', fontSize: 12 },
  locked: { filter: 'blur(4px)', userSelect: 'none', pointerEvents: 'none', opacity: .7 },
  cta: { marginTop: 18, padding: 18, background: 'linear-gradient(120deg,#102f25,#176344)', borderRadius: 16, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' },
  ctaBtn: { border: 0, borderRadius: 12, padding: '12px 20px', fontWeight: 750, cursor: 'pointer', fontSize: 14, background: '#fff', color: '#145b39' }
};

// Realistic sample data — swap for API if you have a `getSamplePlan` endpoint
const SAMPLE = {
  days: [
    {
      date: 'Day 1',
      meals: [
        { mealType: 'breakfast', title: 'Vegetable Poha + Chai', items: [{ name: 'Poha', serving: '1 bowl' }, { name: 'Chai', serving: '1 cup' }], kcal: 320 },
        { mealType: 'mid_morning', title: 'Guava', items: [{ name: 'Guava', serving: '1 medium' }], kcal: 70 },
        { mealType: 'lunch', title: 'Dal + Roti + Sabzi', items: [{ name: 'Dal', serving: '1 katori' }, { name: 'Roti', serving: '2' }, { name: 'Mixed Sabzi', serving: '1 katori' }], kcal: 480 },
        { mealType: 'evening_snack', title: 'Sprouts Chaat', items: [{ name: 'Sprouts', serving: '1 bowl' }], kcal: 140 },
        { mealType: 'dinner', title: 'Khichdi + Curd', items: [{ name: 'Moong Khichdi', serving: '1 bowl' }, { name: 'Curd', serving: '1 katori' }], kcal: 420 }
      ]
    },
    {
      date: 'Day 2',
      meals: [
        { mealType: 'breakfast', title: 'Besan Chilla + Mint Chutney', items: [{ name: 'Besan Chilla', serving: '2' }, { name: 'Chutney', serving: '2 tbsp' }], kcal: 340 },
        { mealType: 'lunch', title: 'Rajma + Rice + Salad', items: [{ name: 'Rajma', serving: '1 katori' }, { name: 'Rice', serving: '1 bowl' }, { name: 'Salad', serving: '1 plate' }], kcal: 520 },
        { mealType: 'dinner', title: 'Palak Paneer + Roti', items: [{ name: 'Palak Paneer', serving: '1 katori' }, { name: 'Roti', serving: '2' }], kcal: 460 }
      ]
    },
    {
      date: 'Day 3',
      meals: [
        { mealType: 'breakfast', title: 'Upma + Coconut Chutney', items: [{ name: 'Upma', serving: '1 bowl' }, { name: 'Chutney', serving: '2 tbsp' }], kcal: 330 },
        { mealType: 'lunch', title: 'Chole + Bhature (1)', items: [{ name: 'Chole', serving: '1 katori' }, { name: 'Bhature', serving: '1' }], kcal: 560 },
        { mealType: 'dinner', title: 'Vegetable Soup + Toast', items: [{ name: 'Soup', serving: '1 bowl' }, { name: 'Whole-wheat Toast', serving: '2' }], kcal: 300 }
      ]
    }
  ]
};

const ICON = { breakfast: '🌅', mid_morning: '🍎', lunch: '🍛', evening_snack: '☕', dinner: '🌙' };

export default function SamplePlan({ onStart }) {
  return (
    <section style={S.wrap} aria-label="Sample meal plan preview">
      <span style={S.badge}>SAMPLE PLAN</span>
      <h2 style={S.title}>This is what a DietCare plan looks like</h2>
      <p style={S.sub}>
        An illustrative 3-day meal preview using familiar Indian foods. It is not a personalised prescription and does not contain targets calculated from your profile.
        Your own plan is generated only after profile validation and health-safety screening.
      </p>

      <div style={S.dayGrid}>
        {SAMPLE.days.map((day, di) => (
          <div key={di} style={S.dayCard}>
            <div style={S.dayTitle}>{day.date}</div>
            <div style={di > 0 ? S.locked : undefined} aria-hidden={di > 0}>
              {day.meals.map((m, mi) => (
                <div key={mi} style={S.meal}>
                  <div>
                    <div className="mealName" style={S.mealName}>
                      {ICON[m.mealType]} {m.title}
                    </div>
                    <div style={S.mealTime}>
                      {m.items.map(x => `${x.name} (${x.serving})`).join(' + ')}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#17623e', whiteSpace: 'nowrap' }}>{m.kcal} kcal</div>
                </div>
              ))}
            </div>
            {di > 0 && (
              <div style={{ marginTop: 10, fontSize: 12, color: '#718078', textAlign: 'center' }}>
                🔒 Unlock to view
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={S.cta}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Get your own personalised plan in 2 minutes</div>
          <div style={{ fontSize: 13, opacity: .85, marginTop: 4 }}>Free 3-day trial · No card required</div>
        </div>
        <button style={S.ctaBtn} onClick={onStart}>Create my plan →</button>
      </div>
    </section>
  );
}