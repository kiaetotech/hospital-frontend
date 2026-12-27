import React, { useMemo, useState } from 'react';

const MEAL_ICON = {
  breakfast: '🌅', mid_morning: '🍎', lunch: '🍛',
  evening_snack: '☕', dinner: '🌙'
};

const S = {
  wrap: {
    background: 'linear-gradient(135deg,#102f25 0%,#176344 60%,#23845b 100%)',
    color: '#fff', borderRadius: 24, padding: 'clamp(20px,3vw,28px)',
    boxShadow: '0 18px 45px rgba(18,75,49,.22)', position: 'relative', overflow: 'hidden'
  },
  glow: {
    position: 'absolute', top: -60, right: -60, width: 220, height: 220,
    borderRadius: '50%', background: 'radial-gradient(circle,rgba(139,219,171,.35),transparent 70%)',
    pointerEvents: 'none'
  },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', position: 'relative' },
  date: { fontSize: 12, letterSpacing: 1.5, opacity: .8, textTransform: 'uppercase' },
  streak: { background: 'rgba(255,255,255,.15)', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: 14, marginTop: 18, position: 'relative' },
  glass: { background: 'rgba(255,255,255,.12)', borderRadius: 16, padding: 16, backdropFilter: 'blur(8px)' },
  glassLabel: { fontSize: 11, letterSpacing: 1, opacity: .8, textTransform: 'uppercase', fontWeight: 700 },
  bigMeal: { fontSize: 'clamp(18px,2.4vw,24px)', fontWeight: 800, margin: '8px 0 4px', lineHeight: 1.2 },
  mealItems: { fontSize: 13, opacity: .9, lineHeight: 1.5 },
  btn: { border: 0, borderRadius: 12, padding: '10px 16px', fontWeight: 750, cursor: 'pointer', fontSize: 13, marginTop: 12, width: '100%' },
  btnPrimary: { background: '#fff', color: '#145b39' },
  btnDone: { background: 'rgba(255,255,255,.2)', color: '#fff', border: '1px solid rgba(255,255,255,.4)' },
  waterRow: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 },
  waterBtn: { border: 0, borderRadius: 8, width: 32, height: 32, fontWeight: 800, cursor: 'pointer', background: 'rgba(255,255,255,.2)', color: '#fff', fontSize: 16 },
  waterVal: { fontSize: 20, fontWeight: 800, minWidth: 60, textAlign: 'center' },
  progressTrack: { height: 6, background: 'rgba(255,255,255,.2)', borderRadius: 999, overflow: 'hidden', marginTop: 8 },
  progressFill: { height: '100%', background: '#8bdbab', borderRadius: 999, transition: 'width .3s ease' }
};

export default function TodayCard({ plan, selectedDay, activeDayKey, completedMeals, waterLitres, streak, trackedToday, trackedDay, onMealToggle, onWaterChange, onSaveDay, saving }) {
  const day = plan?.days?.[selectedDay];
  const meals = day?.meals || [];
  const now = new Date();
  const displayDate = day?.date ? new Date(day.date) : now;
  const dayKey = activeDayKey || (day?.date ? new Date(day.date).toISOString().slice(0, 10) : String(selectedDay));
  const hour = now.getHours();

  // Pick the "next" meal based on time of day, fallback to first uncompleted
  const nextMealIndex = useMemo(() => {
    const timeMap = { breakfast: 8, mid_morning: 11, lunch: 13, evening_snack: 17, dinner: 20 };
    const sorted = meals.map((m, i) => ({ i, t: timeMap[m.mealType] ?? 12 })).sort((a, b) => a.t - b.t);
    const upcoming = sorted.find(({ t }) => hour < t + 2);
    const firstUnchecked = meals.findIndex((_, i) => !completedMeals[`${dayKey}-${i}`]);
    return upcoming?.i ?? (firstUnchecked >= 0 ? firstUnchecked : sorted[0]?.i ?? 0);
  }, [meals, hour, completedMeals, dayKey]);

  const nextMeal = meals[nextMealIndex];
  const nextDone = Boolean(completedMeals[`${dayKey}-${nextMealIndex}`]);
  const completedCount = meals.filter((_, i) => completedMeals[`${dayKey}-${i}`]).length;
  const pct = meals.length ? Math.round((completedCount / meals.length) * 100) : 0;

  if (!plan || !day) return null;

  return (
    <section style={S.wrap} aria-label="Today's diet summary">
      <div style={S.glow} />
      <div style={S.topRow}>
        <div style={S.date}>
          {displayDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
        <div style={S.streak}>🔥 {streak} day{streak === 1 ? '' : 's'} streak</div>
      </div>

      <div style={S.grid}>
        {/* Next meal card — the star */}
        <div style={{ ...S.glass, gridColumn: 'span 2' }}>
          <div style={S.glassLabel}>
            {nextDone ? '✅ Meal logged' : '🍽️ Up next'}
          </div>
          <div style={S.bigMeal}>
            {MEAL_ICON[nextMeal?.mealType] || '🍽️'} {nextMeal?.title || 'No meal scheduled'}
          </div>
          <div style={S.mealItems}>
            {(nextMeal?.items || []).map(x => `${x.name} (${x.serving})`).join(' + ') || '—'}
          </div>
          <button
            style={{ ...S.btn, ...(nextDone ? S.btnDone : S.btnPrimary) }}
            onClick={() => onMealToggle(nextMealIndex, !nextDone)}
          >
            {nextDone ? '✓ Marked as eaten — tap to undo' : 'I ate this →'}
          </button>
        </div>

        {/* Daily progress */}
        <div style={S.glass}>
          <div style={S.glassLabel}>Today's progress</div>
          <div style={{ fontSize: 32, fontWeight: 800, margin: '6px 0' }}>{pct}%</div>
          <div style={S.progressTrack}>
            <div style={{ ...S.progressFill, width: `${pct}%` }} />
          </div>
          <div style={{ fontSize: 12, opacity: .85, marginTop: 8 }}>
            {completedCount} of {meals.length} meals logged
          </div>
        </div>

        {/* Water */}
        <div style={S.glass}>
          <div style={S.glassLabel}>💧 Water</div>
          <div style={S.waterRow}>
            <button aria-label="Remove 250ml" style={S.waterBtn} onClick={() => onWaterChange(Math.max(0, Number((waterLitres - 0.25).toFixed(2))))}>−</button>
            <div style={S.waterVal}>{Number(waterLitres).toFixed(1)}L</div>
            <button aria-label="Add 250ml" style={S.waterBtn} onClick={() => onWaterChange(Math.min(20, Number((waterLitres + 0.25).toFixed(2))))}>+</button>
          </div>
          <div style={{ fontSize: 12, opacity: .85, marginTop: 8 }}>Goal: 2.5–3L</div>
        </div>

        {/* Save check-in */}
        <div style={S.glass}>
          <div style={S.glassLabel}>Daily check-in</div>
          <div style={{ fontSize: 13, opacity: .9, margin: '8px 0', lineHeight: 1.5 }}>
            {(trackedDay ?? trackedToday) ? '✓ This day has been logged' : 'Log this day to keep your streak'}
          </div>
          <button
            style={{ ...S.btn, ...(trackedToday ? S.btnDone : S.btnPrimary), opacity: saving ? .6 : 1 }}
            onClick={onSaveDay}
            disabled={saving}
          >
            {saving ? 'Saving…' : trackedToday ? 'Update today' : 'Save check-in'}
          </button>
        </div>
      </div>
    </section>
  );
}