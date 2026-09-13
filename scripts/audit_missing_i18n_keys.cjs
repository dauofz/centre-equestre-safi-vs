const fs = require('fs');
const path = require('path');

const namespaces = ['admin','common','dashboard','finances','horses','members','modals','planning','showcase','stocks'];

// Load existing keys from FR files - flatten from root
const existingKeys = {};
for (const ns of namespaces) {
  try {
    const filePath = 'public/locales/fr/' + ns + '.json';
    if (!fs.existsSync(filePath)) {
      existingKeys[ns] = new Set();
      continue;
    }
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const keys = new Set();
    function flatten(obj, prefix) {
      for (const [k, v] of Object.entries(obj)) {
        const fullKey = prefix ? prefix + '.' + k : k;
        if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
          flatten(v, fullKey);
        } else {
          keys.add(fullKey);
        }
      }
    }
    flatten(data, '');
    existingKeys[ns] = keys;
  } catch(e) {
    existingKeys[ns] = new Set();
  }
}

// Walk src directory
const allFiles = [];
function walk(dir) {
  const entries = fs.readdirSync(dir, {withFileTypes: true});
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') walk(full);
    else if (e.isFile() && (e.name.endsWith('.tsx') || e.name.endsWith('.ts')) && !e.name.endsWith('.test.ts') && !e.name.endsWith('.d.ts') && !e.name.endsWith('.test.tsx')) allFiles.push(full);
  }
}
walk('src');

// Extract keys with fallbacks
const usedKeys = {};
for (const ns of namespaces) usedKeys[ns] = {};

// Match t('ns.key') and t('ns.key', 'fallback')
// FIX: store the FULL path as the key (ns.key), not just the part after ns.
const tRegex = /t\s*\(\s*(['"`])([a-z]+)\.([a-zA-Z0-9_.]+)\1\s*(?:,\s*(['"`])([^'"`]*)\4)?\s*\)/g;

for (const file of allFiles) {
  try {
    const content = fs.readFileSync(file, 'utf8');
    let match;
    while ((match = tRegex.exec(content)) !== null) {
      const ns = match[2];
      const key = match[3];
      const fallback = match[5] ? match[5].trim() : '';
      if (namespaces.includes(ns)) {
        const fullKey = ns + '.' + key;  // e.g. "admin.adminPanel" matches JSON flattening
        if (!usedKeys[ns][fullKey]) {
          usedKeys[ns][fullKey] = { fallback, files: [] };
        }
        if (!usedKeys[ns][fullKey].files.includes(path.relative('.', file))) {
          usedKeys[ns][fullKey].files.push(path.relative('.', file));
        }
      }
    }
  } catch(e) {}
}

// Report
let totalMissing = 0;
for (const ns of namespaces) {
  const used = usedKeys[ns] || {};
  const existing = existingKeys[ns] || new Set();
  const usedSet = new Set(Object.keys(used));
  
  const missing = [...usedSet].filter(k => !existing.has(k)).sort();
  totalMissing += missing.length;
  
  console.log('\n=== ' + ns + ' ===');
  console.log('Used in code: ' + usedSet.size);
  console.log('Exists in FR file: ' + existing.size);
  console.log('Missing: ' + missing.length);
  
  if (missing.length > 0 && missing.length <= 80) {
    for (const k of missing) {
      const info = used[k];
      const fb = info.fallback ? ' fallback="' + info.fallback + '"' : ' NO FALLBACK';
      console.log('  [MANQUE] ' + k + ' |' + fb + ' | ' + info.files[0]);
    }
  } else if (missing.length > 80) {
    // Show first 40 and last 10
    const keys = [...missing];
    for (const k of keys.slice(0, 40)) {
      const info = used[k];
      const fb = info.fallback ? ' fallback="' + info.fallback + '"' : ' NO FALLBACK';
      console.log('  [MANQUE] ' + k + ' |' + fb);
    }
    console.log('  ... and ' + (keys.length - 50) + ' more');
    for (const k of keys.slice(-10)) {
      const info = used[k];
      const fb = info.fallback ? ' fallback="' + info.fallback + '"' : ' NO FALLBACK';
      console.log('  [MANQUE] ' + k + ' |' + fb);
    }
  }
}

console.log('\n\nTOTAL clés manquantes: ' + totalMissing);
