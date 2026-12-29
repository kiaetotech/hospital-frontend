const fs = require('fs');

const sidebarSrc = fs.readFileSync('src/components/admin/AdminSidebar.jsx', 'utf8');
const appSrc = fs.readFileSync('src/App.js', 'utf8');

const sidebar = [...sidebarSrc.matchAll(/label:\s*'([^']+)'[^}]*?path:\s*'([^']+)'/g)]
  .map(m => ({ label: m[1], raw: m[2], pathname: m[2].split('?')[0] }));

const routePaths = [];
for (const m of appSrc.matchAll(/path\s*=\s*['"]([^'"]+)['"]/g)) routePaths.push(m[1]);
for (const m of appSrc.matchAll(/path\s*=\s*\{\s*['"`]([^'"`]+)['"`]\s*\}/g)) routePaths.push(m[1]);

const routes = [...new Set(routePaths)].sort();

function patternToRegex(p) {
  const esc = p.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  const withParams = esc.replace(/:[^/]+/g, '[^/]+').replace(/\\\*/g, '.*');
  return new RegExp('^' + withParams + '/?$');
}
const compiled = routes.map(r => ({ pattern: r, re: patternToRegex(r) }));
const match = pathname => compiled.find(c => c.re.test(pathname));

console.log('ROUTES IN APP.JS (' + routes.length + '):');
routes.forEach(r => console.log('  ' + r));

console.log('\nSIDEBAR AUDIT (' + sidebar.length + ' tags):');
let dead = 0;
for (const s of sidebar) {
  const m = match(s.pathname);
  if (m) console.log(`  ✅ ${s.pathname.padEnd(38)} ${s.label.padEnd(22)} → ${m.pattern}`);
  else { dead++; console.log(`  ❌ ${s.pathname.padEnd(38)} ${s.label.padEnd(22)} → NO MATCHING ROUTE`); }
}
console.log('\nDead links: ' + dead + ' / ' + sidebar.length);

const orphanRoutes = routes.filter(r => {
  if (r === '*' || r === '/') return false;
  const re = patternToRegex(r);
  return !sidebar.some(s => re.test(s.pathname));
});
if (orphanRoutes.length) {
  console.log('\nApp.js routes not linked from sidebar (informational):');
  orphanRoutes.forEach(r => console.log('  • ' + r));
}
