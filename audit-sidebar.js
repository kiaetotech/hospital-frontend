const { chromium } = require('playwright');
const fs = require('fs');

const BASE = process.env.BASE_URL || 'https://your-frontend-url';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';   // paste a valid adminToken here

// Pull paths from sidebar (strip ?query for navigation; keep full for display)
const src = fs.readFileSync('src/components/admin/AdminSidebar.jsx', 'utf8');
const paths = [...src.matchAll(/label:\s*'([^']+)'[^}]*?path:\s*'([^']+)'/g)]
  .map(m => ({ label: m[1], raw: m[2], pathname: m[2].split('?')[0] }));

// Dedupe by pathname (many tags share a path, e.g. 5 AI tags → /ai-control-center)
const seen = new Set();
const unique = [];
for (const p of paths) {
  if (!seen.has(p.raw)) { seen.add(p.raw); unique.push(p); }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  // Inject admin token before navigation (same key the app reads)
  if (ADMIN_TOKEN) {
    await page.addInitScript((tok) => {
      try { localStorage.setItem('adminToken', tok); } catch (e) {}
    }, ADMIN_TOKEN);
  }

  const results = [];

  for (const { label, raw, pathname } of unique) {
    const errors = [];
    page.removeAllListeners('console');
    page.removeAllListeners('pageerror');
    page.on('console', msg => { if (msg.type() === 'error') errors.push('console: ' + msg.text().slice(0, 160)); });
    page.on('pageerror', err => errors.push('pageerror: ' + err.message.slice(0, 160)));

    // Track failed XHR/fetch (404/401/500) for this navigation
    const badXhr = [];
    const onResponse = (resp) => {
      const req = resp.request();
      const type = req.resourceType();
      if ((type === 'xhr' || type === 'fetch') && resp.status() >= 400) {
        badXhr.push(`${resp.status()} ${req.method()} ${resp.url().slice(0, 120)}`);
      }
    };
    page.on('response', onResponse);

    let status = null;
    try {
      const resp = await page.goto(BASE + raw, { waitUntil: 'networkidle', timeout: 20000 });
      status = resp ? resp.status() : null;
      await page.waitForTimeout(700);
    } catch (e) {
      errors.push('nav: ' + e.message.slice(0, 120));
    }
    page.off('response', onResponse);

    const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 250)).catch(() => '');
    const isBlank = bodyText.trim().length < 20;
    const onLogin = page.url().includes('/login');
    const has404 = /404|not found|page not found/i.test(bodyText);

    const ok = status === 200 && !isBlank && !onLogin && !has404 && errors.length === 0 && badXhr.length === 0;
    results.push({ label, raw, status, isBlank, onLogin, has404, errors, badXhr });

    console.log(`${ok ? '✅' : '❌'} ${raw.padEnd(40)} ${label.padEnd(20)} | http=${status} blank=${isBlank} login=${onLogin} 404=${has404} errs=${errors.length} badXhr=${badXhr.length}`);
    if (badXhr.length) badXhr.slice(0, 3).forEach(x => console.log('     ↳ ' + x));
    if (errors.length) errors.slice(0, 2).forEach(x => console.log('     ↳ ' + x));
  }

  fs.writeFileSync('sidebar-audit-report.json', JSON.stringify(results, null, 2));
  const broken = results.filter(r => !(r.status === 200 && !r.isBlank && !r.onLogin && !r.has404 && r.errors.length === 0 && r.badXhr.length === 0));
  console.log(`\nSUMMARY: ${results.length - broken.length}/${results.length} clean, ${broken.length} flagged`);
  console.log('Full report → sidebar-audit-report.json');
  await browser.close();
})();