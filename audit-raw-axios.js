const fs = require('fs');
const path = require('path');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(jsx?|tsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}

const files = walk('src');
const results = [];

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const usesRawAxios = /import\s+axios\s+from\s+['"]axios['"]/.test(src);
  if (!usesRawAxios) continue;

  // raw axios calls with a relative /api/... path
  const hits = [];
  for (const m of src.matchAll(/axios\s*\.\s*(get|post|put|patch|delete)\s*\(\s*[`'"](\/api\/[^`'"]*)/g)) {
    hits.push(`${m[1].toUpperCase()} ${m[2]}`);
  }
  if (hits.length) {
    results.push({ file: f, hits: [...new Set(hits)] });
  }
}

console.log(`FILES USING RAW AXIOS + RELATIVE /api/ CALLS: ${results.length}\n`);
for (const r of results) {
  console.log(`--- ${r.file} ---`);
  r.hits.forEach(h => console.log('  ' + h));
}
