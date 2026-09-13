/**
 * Script d'audit : trouve les clés i18n du namespace 'common' 
 * (appelées via t('key') sans préfixe) qui sont utilisées dans le code
 * mais absentes des fichiers runtime public/locales/{lang}/common.json.
 */
const fs = require('fs');
const path = require('path');

const PROJECT = path.join(__dirname, '..');

// Load fr/common.json (fallback language) as reference
const commonFr = JSON.parse(fs.readFileSync(path.join(PROJECT, 'public/locales/fr/common.json'), 'utf8'));

// Collect all t('key') calls from source files
function findTCalls(dir, maxFiles = 500) {
  const results = new Set();
  let count = 0;
  
  function walk(d) {
    if (count > maxFiles) return;
    try {
      const entries = fs.readdirSync(d, { withFileTypes: true });
      for (const e of entries) {
        if (count > maxFiles) return;
        const full = path.join(d, e.name);
        if (e.isDirectory() && !e.name.startsWith('node_modules') && !e.name.startsWith('.') && !e.name.startsWith('dist')) {
          walk(full);
        } else if (e.isFile() && (e.name.endsWith('.ts') || e.name.endsWith('.tsx'))) {
          count++;
          const content = fs.readFileSync(full, 'utf8');
          // Match t('simple_key') or t("simple_key") without namespace prefix
          const regex = /\bt\(['"]([a-z_][a-z0-9_]+)['"]\)/g;
          let match;
          while ((match = regex.exec(content)) !== null) {
            const key = match[1];
            // Skip if key contains dots or colons (namespace prefix)
            if (!key.includes('.') && !key.includes(':')) {
              results.add(key);
            }
          }
        }
      }
    } catch (e) {
      // skip
    }
  }
  
  walk(dir);
  return results;
}

console.log('Scanning source files for t(\'key\') calls...');
const usedKeys = findTCalls(path.join(PROJECT, 'src'));
console.log(`Found ${usedKeys.size} unique t('key') calls (no namespace prefix).`);

// Check which keys are missing from fr/common.json
const missing = [...usedKeys].filter(k => !(k in commonFr)).sort();

if (missing.length === 0) {
  console.log('\n✅ All used common keys exist in fr/common.json');
} else {
  console.log(`\n❌ ${missing.length} keys used in code but MISSING from fr/common.json:`);
  missing.forEach(k => console.log(`  - ${k}`));
}

// Also check en/common.json
const commonEn = JSON.parse(fs.readFileSync(path.join(PROJECT, 'public/locales/en/common.json'), 'utf8'));
const missingEn = [...usedKeys].filter(k => !(k in commonEn)).sort();
console.log(`\nKeys missing from en/common.json: ${missingEn.length}`);
if (missingEn.length > 0) missingEn.forEach(k => console.log(`  - ${k}`));

// Check es/de/it/ar
for (const lang of ['es', 'de', 'it', 'ar']) {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(PROJECT, `public/locales/${lang}/common.json`), 'utf8'));
    const m = [...usedKeys].filter(k => !(k in c));
    if (m.length > 0) {
      console.log(`\nKeys missing from ${lang}/common.json: ${m.length}`);
      m.forEach(k => console.log(`  - ${k}`));
    } else {
      console.log(`${lang}/common.json: ✅ All keys present`);
    }
  } catch (e) {
    console.log(`${lang}/common.json: ❌ Error reading file`);
  }
}
