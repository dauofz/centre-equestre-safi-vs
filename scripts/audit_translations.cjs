const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ─── 1. Extract all t('...') or t("...") calls from source files ───

function extractTranslationKeys(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const keys = new Set();

  // Determine which namespace this file uses
  // Look for useTranslation('some-ns') pattern
  let ns = 'common'; // default
  const nsMatch = content.match(/useTranslation\s*\(\s*['"]([\w-]+)['"]\s*\)/);
  if (nsMatch) {
    ns = nsMatch[1];
  }
  // Also check for const { t: tc } = useTranslation('common')
  const tcMatch = content.match(/useTranslation\s*\(\s*['"]([\w-]+)['"]\s*\).*?:\s*(\w+)\s*}/);
  
  // Extract all t(...) calls - but we need to be careful about context
  // Find each t( pattern and extract the key
  const tCalls = content.matchAll(/(\w+)\(\s*(['"`])([^'"`]+)\2\s*\)/g);
  for (const match of tCalls) {
    const funcName = match[1];
    const key = match[3];
    // Only count t() calls, not other functions like JSON.parse()
    if (funcName === 't' && !key.startsWith('.') && !key.includes('/') && !key.includes(' ')) {
      keys.add(JSON.stringify({ key, ns }));
    }
  }

  return { keys: [...keys].map(k => JSON.parse(k)), ns };
}

// ─── 2. Load all translation files ───

function loadTranslations(dir) {
  const result = {};
  if (!fs.existsSync(dir)) return result;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  for (const file of files) {
    const ns = file.replace('.json', '');
    result[ns] = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
  }
  return result;
}

// ─── 3. Check if a key exists in translations ───

function keyExists(translations, ns, key) {
  const data = translations[ns];
  if (!data) return false;
  
  // Handle dotted keys like "modals.addTransaction"
  const parts = key.split('.');
  let current = data;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return false;
    }
  }
  // Key should resolve to a string, not an object
  return typeof current === 'string';
}

// ─── 4. Check with fallback namespaces ───

function keyExistsWithFallback(translations, ns, key, fallbackNS) {
  if (keyExists(translations, ns, key)) return true;
  for (const fallback of fallbackNS) {
    if (keyExists(translations, fallback, key)) return true;
  }
  return false;
}

// ─── 5. Check if a key resolves to an object (bug!) ───

function keyIsObject(translations, ns, key) {
  const data = translations[ns];
  if (!data) return false;
  const parts = key.split('.');
  let current = data;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return false;
    }
  }
  return typeof current === 'object' && current !== null && !Array.isArray(current);
}

// ─── MAIN ───

const srcDir = 'D:\\centre-équestre-safi-VS\\src';
const localeDir = 'D:\\centre-équestre-safi-VS\\public\\locales\\fr';
const configNS = ['common', 'horses', 'members', 'finances', 'stocks', 'planning', 'admin', 'showcase'];
const fallbackNS = ['horses', 'members', 'finances', 'stocks', 'planning', 'admin', 'showcase'];

const translations = loadTranslations(localeDir);
console.log('Loaded namespaces:', Object.keys(translations).join(', '));
console.log('');

// Scan all source files
const allFiles = [];
function scanDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.')) {
      scanDir(fullPath);
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      allFiles.push(fullPath);
    }
  }
}
scanDir(srcDir);
console.log(`Scanning ${allFiles.length} source files...`);

const allKeys = []; // { key, ns, file }
const objectKeys = []; // keys that resolve to objects instead of strings

for (const file of allFiles) {
  try {
    const { keys } = extractTranslationKeys(file);
    for (const { key, ns } of keys) {
      allKeys.push({ key, ns, file: file.replace(srcDir, 'src') });
      
      if (keyIsObject(translations, ns, key)) {
        objectKeys.push({ key, ns, file: file.replace(srcDir, 'src') });
      }
    }
  } catch (e) {
    // skip binary or unreadable files
  }
}

console.log(`\nFound ${allKeys.length} t() call sites`);
console.log(`Found ${objectKeys.length} keys that resolve to objects instead of strings\n`);

// Check for missing keys
const missing = [];
for (const { key, ns, file } of allKeys) {
  let exists = false;
  // Default namespace check
  if (ns === 'common') {
    exists = keyExists(translations, 'common', key);
    if (!exists) {
      // Check fallback namespaces
      for (const fb of fallbackNS) {
        if (keyExists(translations, fb, key)) {
          exists = true;
          break;
        }
      }
    }
  } else {
    // Check the specific namespace
    exists = keyExists(translations, ns, key);
  }
  
  if (!exists) {
    missing.push({ key, ns, file });
  }
}

// Group missing by namespace
const byNS = {};
for (const m of missing) {
  if (!byNS[m.ns]) byNS[m.ns] = [];
  byNS[m.ns].push(m);
}

console.log('═══ MISSING KEYS ═══');
for (const [ns, items] of Object.entries(byNS)) {
  console.log(`\n--- Namespace: ${ns} (${items.length} missing) ---`);
  // Deduplicate by key
  const deduped = [...new Set(items.map(i => i.key))].sort();
  for (const key of deduped) {
    const files = items.filter(i => i.key === key).map(i => i.file);
    console.log(`  ${key}`);
    console.log(`    → ${files.slice(0, 3).join(', ')}${files.length > 3 ? ` +${files.length - 3} more` : ''}`);
  }
}

console.log(`\n\n═══ OBJECT KEYS (potential leaks) ═══`);
const objByNS = {};
for (const o of objectKeys) {
  if (!objByNS[o.ns]) objByNS[o.ns] = [];
  objByNS[o.ns].push(o);
}
for (const [ns, items] of Object.entries(objByNS)) {
  console.log(`\n--- Namespace: ${ns} (${items.length}) ---`);
  const deduped = [...new Set(items.map(i => i.key))].sort();
  for (const key of deduped) {
    const files = items.filter(i => i.key === key).map(i => i.file);
    console.log(`  ${key}`);
    console.log(`    → ${files.slice(0, 2).join(', ')}${files.length > 2 ? ` +${files.length - 2} more` : ''}`);
  }
}

console.log(`\n\n═══ SUMMARY ═══`);
console.log(`Total t() calls: ${allKeys.length}`);
console.log(`Missing keys: ${missing.length}`);
console.log(`Object keys: ${objectKeys.length}`);

// Also check: t('dashboard'), t('horses'), t('planning') - should be strings or objects?
console.log(`\n═══ KEY TYPE CHECK (common namespace) ═══`);
const importantRootKeys = ['dashboard', 'horses', 'planning', 'cavalerie', 'modals'];
for (const key of importantRootKeys) {
  const exists = keyExists(translations, 'common', key);
  const isObj = keyIsObject(translations, 'common', key);
  const type = exists ? 'string' : (isObj ? 'OBJECT (potential leak)' : 'MISSING');
  console.log(`  ${key}: ${type}`);
}

console.log(`\n═══ KEYS USING NAMESPACE PREFIX (e.g. t('planning:xxx')) ═══`);
// Scan for colon-separated namespace prefixes like t('showcase:xxx')
for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const colonMatches = content.matchAll(/t\(\s*['"`]([\w-]+):([^'"`]+)['"`]\s*\)/g);
  for (const m of colonMatches) {
    const ns = m[1];
    const key = m[2];
    const fileRel = file.replace(srcDir, 'src');
    if (!keyExists(translations, ns, key)) {
      console.log(`  ${ns}:${key} → ${fileRel} (MISSING)`);
    }
  }
}
