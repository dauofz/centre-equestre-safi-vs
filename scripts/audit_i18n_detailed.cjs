const fs = require('fs');
const path = require('path');

// ── 1. Collect all t() keys from source ──
const files = [];
function walk(dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') walk(full);
      else if (e.isFile() && (e.name.endsWith('.ts') || e.name.endsWith('.tsx')) && !e.name.endsWith('.d.ts')) files.push(full);
    }
  } catch(e) {}
}
walk('./src');

const allTCalls = [];
const regex = /\bt\(['"`]([^'"`]+)['"`]/g;

for (const file of files) {
  try {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      let m;
      while ((m = regex.exec(lines[i])) !== null) {
        const key = m[1].trim();
        if (!key.includes('\n') && !key.includes('\r')) {
          allTCalls.push({ key, file: file, line: i + 1 });
        }
      }
    }
  } catch(e) {}
}

// ── 2. Build flattened lookup for all FR namespace files ──
const nsFiles = {
  common: 'public/locales/fr/common.json',
  admin: 'public/locales/fr/admin.json',
  finances: 'public/locales/fr/finances.json',
  horses: 'public/locales/fr/horses.json',
  members: 'public/locales/fr/members.json',
  planning: 'public/locales/fr/planning.json',
  showcase: 'public/locales/fr/showcase.json',
  stocks: 'public/locales/fr/stocks.json',
};

function flattenKeys(obj, prefix, result) {
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? prefix + '.' + k : k;
    result.add(fullKey);
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      flattenKeys(v, fullKey, result);
    }
  }
}

const nsKeys = {};
for (const [ns, fp] of Object.entries(nsFiles)) {
  try {
    const obj = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const s = new Set();
    flattenKeys(obj, '', s);
    nsKeys[ns] = s;
  } catch(e) {
    nsKeys[ns] = new Set();
  }
}

// ── 3. Categorize ──
const categories = {
  'FOUND_in_common': [],
  'FOUND_in_fallback': [],
  'TRUE_LEAK': [],
  'DYNAMIC_LOOKUP': [],
  'NS_PREFIXED': [],
};

for (const call of allTCalls) {
  const key = call.key;

  // Namespace prefix: t('admin:xyz')
  if (key.includes(':')) {
    categories['NS_PREFIXED'].push(call);
    continue;
  }

  // Dynamic: contains template vars, spaces, or all-caps constants
  if (key.includes('$') || key.includes(' ') || key.includes('{') || /^[A-Z0-9_]+$/.test(key) || /^\d+$/.test(key)) {
    categories['DYNAMIC_LOOKUP'].push(call);
    continue;
  }

  // Check common first (default namespace)
  if (nsKeys.common.has(key)) {
    categories['FOUND_in_common'].push(call);
    continue;
  }

  // Check fallbackNS in order
  const fallbackOrder = ['horses', 'members', 'finances', 'stocks', 'planning', 'admin', 'showcase'];
  let found = false;
  for (const ns of fallbackOrder) {
    if (nsKeys[ns].has(key)) {
      categories['FOUND_in_fallback'].push({ ...call, resolvedBy: ns });
      found = true;
      break;
    }
  }

  if (!found) {
    categories['TRUE_LEAK'].push(call);
  }
}

// ── 4. Print summary ──
console.log('══════════════════════════════════════════');
console.log('  AUDIT i18n FR — CATÉGORISATION COMPLÈTE');
console.log('══════════════════════════════════════════');
console.log('');

const totalCalls = allTCalls.length;
console.log('Total appels t() scannés : ' + totalCalls);
console.log('Fichiers source : ' + files.length);
console.log('');

// Count unique keys per category
const uniqueByCat = {};
for (const [cat, calls] of Object.entries(categories)) {
  const unique = new Set(calls.map(c => c.key));
  uniqueByCat[cat] = { count: calls.length, unique: unique.size };
}

console.log('┌──────────────────────┬──────────┬──────────┐');
console.log('│ Catégorie            │ Appels   │ Clés un. │');
console.log('├──────────────────────┼──────────┼──────────┤');
for (const [cat, info] of Object.entries(uniqueByCat)) {
  console.log('│ ' + cat.padEnd(20) + ' │ ' + String(info.count).padStart(8) + ' │ ' + String(info.unique).padStart(8) + ' │');
}
console.log('└──────────────────────┴──────────┴──────────┘');
console.log('');

// ── 5. Print TRUE LEAKS with locations ──
const leakKeys = {};
for (const call of categories['TRUE_LEAK']) {
  if (!leakKeys[call.key]) leakKeys[call.key] = { files: new Set(), lines: [] };
  leakKeys[call.key].files.add(call.file.replace(/^.*src[\\\/]/, ''));
  leakKeys[call.key].lines.push(call.line);
}

console.log('🔴 ' + Object.keys(leakKeys).length + ' VRAIES FUITES (introuvables dans TOUS les namespaces)');
console.log('');

const sortedLeaks = Object.entries(leakKeys).sort((a, b) => a[0].localeCompare(b[0]));
for (const [key, info] of sortedLeaks) {
  const fileList = [...info.files].slice(0, 2).join(', ');
  const extra = info.files.size > 2 ? ' (+' + (info.files.size - 2) + ')' : '';
  const maxLine = Math.max(...info.lines);
  const minLine = Math.min(...info.lines);
  const lines = minLine === maxLine ? 'l.' + minLine : 'l.' + minLine + '-' + maxLine;
  console.log('  ' + key);
  console.log('    → ' + fileList + extra + ' (' + lines + ')');
}

// ── 6. Print DYNAMIC keys ──
const dynKeys = [...new Set(categories['DYNAMIC_LOOKUP'].map(c => c.key))];
console.log('');
console.log('⚠️  ' + dynKeys.length + ' CLÉS DYNAMIQUES (template literals / variables)');
console.log('');
for (const key of dynKeys.sort()) {
  const calls = categories['DYNAMIC_LOOKUP'].filter(c => c.key === key).slice(0, 3);
  const firstCall = calls[0];
  const shortFile = firstCall.file.replace(/^.*src[\\\/]/, '');
  console.log('  ' + key + ' → ' + shortFile + ':' + firstCall.line);
}

// ── 7. Print NS_PREFIXED ──
const prefixedKeys = [...new Set(categories['NS_PREFIXED'].map(c => c.key))];
console.log('');
console.log('🔵 ' + prefixedKeys.length + ' CLÉS AVEC NAMESPACE PRÉFIXÉ');
console.log('');
for (const key of prefixedKeys.sort()) {
  const calls = categories['NS_PREFIXED'].filter(c => c.key === key).slice(0, 2);
  const firstCall = calls[0];
  const shortFile = firstCall.file.replace(/^.*src[\\\/]/, '');
  const ns = key.split(':')[0];
  const subKey = key.split(':').slice(1).join(':');
  const existsInNs = nsKeys[ns] && nsKeys[ns].has(subKey);
  console.log('  ' + key + ' → ' + shortFile + ':' + firstCall.line + (existsInNs ? ' ✅' : ' ❌ introuvable dans ' + ns + '.json'));
}

// ── 8. Print fallback-resolved keys ──
const fallbackKeys = {};
for (const call of categories['FOUND_in_fallback']) {
  const dictKey = call.key + ' (via ' + call.resolvedBy + ')';
  if (!fallbackKeys[dictKey]) fallbackKeys[dictKey] = { files: new Set(), lines: [] };
  fallbackKeys[dictKey].files.add(call.file.replace(/^.*src[\\\/]/, ''));
  fallbackKeys[dictKey].lines.push(call.line);
}

console.log('');
console.log('✅ ' + Object.keys(fallbackKeys).length + ' CLÉS RÉSOLUES VIA FALLBACKNS');
console.log('');
const sortedFallback = Object.entries(fallbackKeys).sort((a, b) => a[0].localeCompare(b[0]));
for (const [keyInfo] of sortedFallback.slice(0, 31)) {
  console.log('  ' + keyInfo);
}

// ── Cleanup temp files ──
console.log('\n✅ Analyse terminée');
