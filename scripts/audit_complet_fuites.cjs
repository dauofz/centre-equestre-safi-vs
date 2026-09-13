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
        if (keyFileMap[key].length < 3) keyFileMap[key].push(path.relative('.', file).replace(/\\/g, '/'));
      }
    }
  } catch(e) {}
}

console.log(`\n=== PART 1: i18n KEY STATS ===`);
console.log(`Source files scanned: ${files.length}`);
console.log(`Unique t('key') calls: ${Object.keys(keyFileMap).length}`);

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
      missing.push({ key, files: sourceFiles, type: 'namespaced' });
    }
  } else {
    // Check all fallback namespaces
    const found = frKeys.has(key) || nsFiles.some(ns => {
      try {
        const obj = JSON.parse(fs.readFileSync(`public/locales/fr/${ns}.json`, 'utf8'));
        const s = new Set();
        flattenKeys(obj, '', s);
        return s.has(key);
      } catch(e) { return false; }
    });
    if (!found) {
      missing.push({ key, files: sourceFiles, type: 'plain' });
    }
  }
}

console.log(`\n=== PART 2: TRUE i18n LEAKS (FR — will show key names in UI) ===`);
console.log(`Total: ${missing.length}`);

// Group by source directory
const byDir = {};
for (const m of missing) {
  const dir = m.files[0] ? m.files[0].split('/').slice(0, -1).join('/') || m.files[0] : 'unknown';
  if (!byDir[dir]) byDir[dir] = [];
  byDir[dir].push(m);
}

for (const [dir, items] of Object.entries(byDir).sort()) {
  console.log(`\n📁 ${dir}/`);
  for (const m of items) {
    const files = m.files.join(', ');
    console.log(`   ${m.key}  → ${files}`);
  }
}

// ─── 4. Check for CORRUPTED translations (FR text leaked into other languages) ───
console.log(`\n\n=== PART 3: CORRUPTED TRANSLATIONS (FR text leaking to other langs) ===`);

// Load FR common values
const frCommon = JSON.parse(fs.readFileSync('public/locales/fr/common.json', 'utf8'));

function checkForFrLeaks(obj, frRef, lang, prefix = '') {
  const issues = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? prefix + '.' + k : k;
    if (typeof v === 'string' && frRef[k] && typeof frRef[k] === 'string' && v !== frRef[k]) {
      // Check if the target value still contains French words
      const frenchPatterns = /(est|la |le |les |des |du |en |au |aux |ne |pas |peut |être |sont |avec |pour |dans |sur |par |très |plus |une |cette |tous |toutes |qui |que |dans |entre |chez |sans |avant |après )/gi;
      const frWordsInTarget = (v.match(frenchPatterns) || []).length;
      // If target has lots of French patterns, it's likely corrupted
      if (frWordsInTarget > 3 && frWordsInTarget > Math.floor((v.match(/\b[a-zA-ZÀ-ÿ]+\b/g) || []).length / 3)) {
        issues.push({ key: fullKey, fr: frRef[k], lang, value: v });
      }
    }
    if (typeof v === 'object' && v !== null && !Array.isArray(v) && frRef[k] && typeof frRef[k] === 'object') {
      issues.push(...checkForFrLeaks(v, frRef[k], lang, fullKey));
    }
  }
  return issues;
}

const corrupted = {};
for (const lang of ['en', 'es', 'de', 'it', 'ar']) {
  try {
    const obj = JSON.parse(fs.readFileSync(`public/locales/${lang}/common.json`, 'utf8'));
    corrupted[lang] = checkForFrLeaks(obj, frCommon, lang);
  } catch(e) {
    console.log(`${lang}: ERROR reading file`);
  }
}

for (const [lang, issues] of Object.entries(corrupted)) {
  if (issues.length > 0) {
    console.log(`\n⚠️  ${lang}/common.json — ${issues.length} corrupted key(s):`);
    for (const iss of issues) {
      console.log(`   ${iss.key}`);
      console.log(`     FR ref: ${iss.fr.substring(0, 60)}`);
      console.log(`     ${lang} val: ${iss.value.substring(0, 60)}`);
    }
  } else {
    console.log(`\n✅ ${lang}/common.json — clean`);
  }
}

// ─── 5. Check specific admin keys in non-FR languages ───
console.log(`\n\n=== PART 4: ADMIN KEYS IN NON-FR LANGUAGES ===`);

const adminKeysToCheck = [
  'maintenanceAndSimulation', 'databaseTools', 'syncCavalry', 'syncDescription',
  'syncHorses', 'dataSimulator', 'simulatorDescription', 'launchSimulation',
  'changesSyncedRealTime', 'horsesSynced', 'operation', 'simulating',
  'resetData', 'resetConfirmMessage', 'yesDeleteAll', 'noAddOnly',
  'dbCleanedSeeded', 'dataAddedSuccess', 'permissionError', 'actionRefused',
  'langDistinction'
];

for (const lang of ['en', 'es', 'de', 'it', 'ar']) {
  try {
    const obj = JSON.parse(fs.readFileSync(`public/locales/${lang}/admin.json`, 'utf8'));
    const missing = adminKeysToCheck.filter(k => !(k in obj));
    if (missing.length > 0) {
      console.log(`\n⚠️  ${lang}/admin.json — ${missing.length} missing keys:`);
      for (const k of missing) console.log(`   ${k}`);
    } else {
      console.log(`\n✅ ${lang}/admin.json — all ${adminKeysToCheck.length} keys present`);
    }
  } catch(e) {
    console.log(`\n❌ ${lang}/admin.json — ERROR`);
  }
}

// ─── 6. RÈGLE CAPITALE: Check for BDD names in ADMIN.JSON FR values ───
console.log(`\n\n=== PART 5: RÈGLE CAPITALE — Tech/BDD names in FR admin.json values ===`);

const frAdmin = JSON.parse(fs.readFileSync('public/locales/fr/admin.json', 'utf8'));
const bddPatterns = [
  /data\b/i, /database\b/i, /sync\b/i, /simulat/i, /seed\b/i,
  /config\b/i, /param\b/i, /admin\b/i, /permission/i, /action/i,
  /reset\b/i, /import\b/i, /export\b/i, /backup\b/i, /restore\b/i,
  /record\b/i, /boolean/i, /string/i, /number/i, /array/i,
  /timestamp/i, /field\b/i, /value\b/i, /key\b/i, /id\b/i,
  /uid\b/i, /role\b/i.replace(/role\b/i, ''),  // remove role - it's OK in admin context
];

function checkBddLeaks(obj, prefix = '') {
  const issues = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? prefix + '.' + k : k;
    if (typeof v === 'string') {
      // Check if value contains English tech terms (unacceptable in FR UI)
      const techTerms = /\b(data|sync|simulation|import|export|backup|restore|record|config|database)\b/i;
      if (v.match(techTerms) && !k.match(/^vitrine\./)) {
        // Exclude if the FR value is proper French already
        const frProper = !/[a-z]+[A-Z]/.test(v) || true;
        if (/\b(Sync|Data|Import|Export|Backup|Restore)\b/.test(v)) {
          issues.push({ key: fullKey, value: v, problem: 'English tech term in FR UI text' });
        }
      }
    }
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      issues.push(...checkBddLeaks(v, fullKey));
    }
  }
  return issues;
}

const bddIssues = checkBddLeaks(frAdmin);
if (bddIssues.length > 0) {
  console.log(`Found ${bddIssues.length} potential BDD leaks:`);
  for (const iss of bddIssues) {
    console.log(`   ${iss.key}: "${iss.value.substring(0, 80)}"`);
    console.log(`   ⚠ ${iss.problem}`);
  }
} else {
  console.log(`✅ No BDD name leaks found in FR admin.json values`);
}

// ─── 7. Summary ───
console.log(`\n\n========== SUMMARY ==========`);
console.log(`Source t() calls: ${Object.keys(keyFileMap).length}`);
console.log(`FR leaks (key shown in UI): ${missing.length}`);
for (const lang of ['en', 'es', 'de', 'it', 'ar']) {
  const c = corrupted[lang] || [];
  console.log(`${lang} corrupted translations: ${c.length}`);
}
console.log(`\nCorrections needed:`);
console.log(`1. Fix ${missing.filter(m => !m.key.startsWith('admin:') && !m.key.startsWith('members:')).length} FR leak keys`);
console.log(`2. Fix corrupted translations in EN, ES, DE, IT, AR`);
console.log(`3. Add missing admin.json keys to ES, DE, IT, AR`);
console.log(`4. Check for BDD-style labels`);
