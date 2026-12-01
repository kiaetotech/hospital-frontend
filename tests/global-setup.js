// Pings /api/health until 200 before any test runs.
// Render free tier sleeps after 15 min idle (~50-60s wake). Without this,
// the first test in a cold morning session times out.
const API = 'https://hospital-backend-ilhi.onrender.com';

module.exports = async () => {
  const url = `${API}/api/health`;
  console.log(`[global-setup] warming backend: ${url}`);
  for (let i = 1; i <= 5; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(70000) });
      if (r.ok) {
        const body = await r.json();
        console.log(`[global-setup] backend awake (attempt ${i}):`, body.status);
        return;
      }
      console.log(`[global-setup] attempt ${i}: HTTP ${r.status}, retrying…`);
    } catch (e) {
      console.log(`[global-setup] attempt ${i} failed: ${e.message}, retrying…`);
    }
    await new Promise(r => setTimeout(r, 3000));
  }
  throw new Error('[global-setup] backend never woke up after 5 attempts');
};
