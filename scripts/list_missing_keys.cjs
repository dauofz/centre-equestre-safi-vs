const fs = require('fs');
const path = require('path');

// ─── 1. Collect ALL t() calls from source code ───
const files = [];
function walk(dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') walk(full);
      else if (e.isFile() && (e.name.endsWith('.ts') || e.name.endsWith('.tsx')) && !e.name.endsWith('.d.ts') && !e.name.includes('.test.') && !e.name.includes('.spec.')) files.push(full);
    }
  } catch(e) {}
}
walk('./src');

const keyFileMap = {};
const regex = /\bt\(['"`]([^'"`]+)['"`]/g;

for (const file of files) {
  try {
    const content = fs.readFileSync(file, 'utf8');
    let m;
    while ((m = regex.exec(content)) !== null) {
      const key = m[1].trim();
      if (!key.includes('\n') && !key.includes('\r')) {
        if (!keyFileMap[key]) keyFileMap[key] = [];
        if (keyFileMap[key].length < 2) keyFileMap[key].push(path.relative('.', file).replace(/\\/g, '/'));
      }
    }
  } catch(e) {}
}

// ─── 2. Load all FR runtime keys ───
function flattenKeys(obj, prefix, set) {
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? prefix + '.' + k : k;
    set.add(fullKey);
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) flattenKeys(v, fullKey, set);
  }
}

const nsFiles = ['common', 'admin', 'finances', 'horses', 'members', 'planning', 'showcase', 'stocks'];

function loadAllRuntimeKeys(lang) {
  const allKeys = new Set();
  for (const ns of nsFiles) {
    try {
      const obj = JSON.parse(fs.readFileSync('public/locales/' + lang + '/' + ns + '.json', 'utf8'));
      flattenKeys(obj, '', allKeys);
    } catch(e) {}
  }
  return allKeys;
}

const frKeys = loadAllRuntimeKeys('fr');

// ─── 3. Find t() calls NOT resolved by FR runtime files ───
const missing = [];
for (const [key, sourceFiles] of Object.entries(keyFileMap)) {
  const nsMatch = key.match(/^([a-z]+):(.+)/);
  if (nsMatch) {
    const [, ns, subKey] = nsMatch;
    if (!frKeys.has(subKey)) {
      missing.push({ key, subKey, ns, files: sourceFiles, type: 'namespaced' });
    }
  } else {
    const found = frKeys.has(key) || nsFiles.some(ns => {
      try {
        const obj = JSON.parse(fs.readFileSync(`public/locales/fr/${ns}.json`, 'utf8'));
        const s = new Set();
        flattenKeys(obj, '', s);
        return s.has(key);
      } catch(e) { return false; }
    });
    if (!found) {
      // Determine target namespace based on source file
      const file = sourceFiles[0] || '';
      let targetNs = 'common';
      if (file.includes('/admin/') || file.includes('AdminPanel') || file.includes('Admin')) targetNs = 'admin';
      else if (file.includes('/finances/') || file.includes('Finances')) targetNs = 'finances';
      else if (file.includes('/horses/') || file.includes('Horses')) targetNs = 'horses';
      else if (file.includes('/members/') || file.includes('Members')) targetNs = 'members';
      else if (file.includes('/planning/') || file.includes('Planning')) targetNs = 'planning';
      else if (file.includes('/showcase/') || file.includes('Showcase')) targetNs = 'showcase';
      
      missing.push({ key, ns: targetNs, files: sourceFiles, type: 'plain' });
    }
  }
}

// Output as JSON for script consumption
console.log(JSON.stringify(missing, null, 2));
