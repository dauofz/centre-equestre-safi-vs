const fs = require('fs');
const path = require('path');

// 1. Collect all keys from namespace files
const nsDir = 'src/lib/translations';
const nsFiles = ['common.ts', 'horses.ts', 'members.ts', 'finances.ts', 'stocks.ts', 'planning.ts', 'admin.ts', 'showcase.ts'];

function extractKeys(obj, prefix) {
  let keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const keyPath = prefix ? prefix + '.' + k : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      keys.push(...extractKeys(v, keyPath));
    } else {
      keys.push(keyPath);
    }
  }
  return keys;
}

const allNsKeys = new Set();

for (const file of nsFiles) {
  const fp = path.join(nsDir, file);
  const content = fs.readFileSync(fp, 'utf8');
  const match = content.match(/export default\s*({[\s\S]*?});?\s*(?:\/\/|$)/);
  if (match) {
    try {
      const obj = eval('(' + match[1] + ')');
      for (const lang of ['fr', 'en', 'es', 'ar', 'de', 'it']) {
        if (obj[lang]) {
          const langKeys = extractKeys(obj[lang], '');
          langKeys.forEach(k => allNsKeys.add(lang + '.' + k));
        }
      }
    } catch(e) {
      console.log('Error parsing', file, e.message);
    }
  }
}

console.log('=== Total namespace keys across all languages:', allNsKeys.size);

// 2. Read i18n.ts and extract keys from the resources object
const i18nContent = fs.readFileSync('src/lib/i18n.ts', 'utf8');

// Extract the resources object - find each language's translation section
function extractKeysFromSection(content, startMarker, endMarker) {
  const start = content.indexOf(startMarker);
  if (start === -1) return [];
  const end = content.indexOf(endMarker, start + startMarker.length);
  if (end === -1) return [];
  const section = content.substring(start + startMarker.length, end);
  
  const keys = [];
  const keyRegex = /\s+([a-zA-Z_][a-zA-Z0-9_]*):\s+(?:"[^"]*"|'[^']*'|\{[^}]*\}|\d+|true|false)/g;
  let match;
  while ((match = keyRegex.exec(section)) !== null) {
    // Skip structural keywords
    if (!['fr', 'en', 'es', 'ar', 'de', 'it', 'translation', 'modals'].includes(match[1])) {
      keys.push(match[1]);
    }
  }
  return keys;
}

// For FR
const frKeys = extractKeysFromSection(i18nContent, 'fr: {\n    translation: {', '\n  },\n  ar:');
console.log('\n=== FR keys in i18n.ts:', frKeys.length);

// For EN
const enKeys = extractKeysFromSection(i18nContent, 'en: {\n    translation: {', '\n  },\n  es:');
console.log('=== EN keys in i18n.ts:', enKeys.length);

// Check which FR keys exist in namespace files
const frMissing = frKeys.filter(k => !allNsKeys.has('fr.' + k));
console.log('\n=== FR keys ONLY in i18n.ts (not in namespace files):', frMissing.length);
console.log(JSON.stringify(frMissing, null, 2));

// Check which EN keys exist in namespace files
const enMissing = enKeys.filter(k => !allNsKeys.has('en.' + k));
console.log('\n=== EN keys ONLY in i18n.ts (not in namespace files):', enMissing.length);
console.log(JSON.stringify(enMissing, null, 2));
