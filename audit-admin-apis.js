const fs = require('fs');
const path = require('path');

const adminDir = path.join('src', 'pages', 'admin');
const files = fs.readdirSync(adminDir).filter(f => f.endsWith('.jsx'));

console.log('ADMIN COMPONENTS → API CALLS\n');

for (const f of files) {
  const src = fs.readFileSync(path.join(adminDir, f), 'utf8');
  const calls = new Set();
  for (const m of src.matchAll(/\b(?:api|adminApi|axios)\s*\.\s*(get|post|put|patch|delete)\s*\(\s*[`'"]([^`'"]+)/g)) {
    calls.add(`${m[1].toUpperCase()} ${m[2]}`);
  }
  for (const m of src.matchAll(/\b(\w+Api|\w+Service)\s*\.\s*(\w+)\s*\(/g)) {
    calls.add(`${m[1]}.${m[2]}()`);
  }
  if (calls.size) {
    console.log(`--- ${f} ---`);
    [...calls].forEach(c => console.log('  ' + c));
  }
}