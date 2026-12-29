const { chromium } = require('playwright');
const fs = require('fs');

const BASE = process.env.BASE_URL || 'https://your-frontend-url';
const USER_DATA_DIR = process.env.CHROME_PROFILE || 'C:\\Users\\hp\\AppData\\Local\\Google\\Chrome\\User Data';

const src = fs.readFileSync('src/components/admin/AdminSidebar.jsx', 'utf8');
const paths = [...src.matchAll(/label:\s*'([^']+)'[^}]*?path:\s*'([^']+)'/g)]
  .map(m => ({ label: m[1], raw: m[2] }));
const seen = new Set(); const unique = [];
for (const p of paths) if (!seen.has(p.raw)) { seen.add(p.raw); unique.push(p); }

(async () => {
  const ctx = await chromium.launchPersistentContext(USER_DATA_DIR, {
    headless: false,   // must be false — Chrome locks profile for headless
    channel: 'chrome', // use installed Chrome
    args: ['--profile-directory=Default'],
  });
  const page = ctx.pages()[0] || await ctx.newPage();

  const results = [];
  for (const { label, raw } of unique) {
    const errors = [], badXhr = [];
    page.removeAllListeners('console'); page.removeAllListeners('pageerror');
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0,160)); });
    page.on('pageerror', e => errors.push(e.message.slice(0,160)));
    const onResp = (r) => {
      const rt = r.request().resourceType();
      if ((rt === 'xhr' || rt === 'fetch') && r.status() >= 400)
        badXhr.push(`${r.status()} ${r.request().method()} ${r.url().slice(0,120)}`);
    };
    page.on('response', onResp);

    let status = null;
    try { const r = await page.goto(BASE + raw, { waitUntil: 'networkidle', timeout: 20000 }); status = r?.status(); await page.waitForTimeout(600); }
    catch (e) { errors.push('nav: ' + e.message.slice(0,120)); }
    page.off('response', onResp);

    const body = await page.evaluate(() => document.body.innerText.slice(0,250)).catch(()=> '');
    const isBlank = body.trim().length < 20;
    const onLogin = page.url().includes('/login');
    const has404 = /404|not found|page not found/i.test(body);
    const ok = status===200 && !isBlank && !onLogin && !has404 && !errors.length && !badXhr.length;
    results.push({ label, raw, status, isBlank, onLogin, has404, errors, badXhr });
    console.log(`${ok?'✅':'❌'} ${raw.padEnd(40)} ${label.padEnd(20)} | http=${status} blank=${isBlank} login=${onLogin} 404=${has404} errs=${errors.length} badXhr=${badXhr.length}`);
    badXhr.slice(0,3).forEach(x => console.log('     ↳ ' + x));
    errors.slice(0,2).forEach(x => console.log('     ↳ ' + x));
  }
  fs.writeFileSync('sidebar-audit-report.json', JSON.stringify(results, null, 2));
  console.log(`\nFull report → sidebar-audit-report.json`);
  await ctx.close();
})();