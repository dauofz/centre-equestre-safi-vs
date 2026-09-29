const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('dist')) {
        results = results.concat(walk(file));
      }
    } else if (file.endsWith('.tsx')) {
      if (!file.endsWith('.test.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('src');

const locales = {
  common: JSON.parse(fs.readFileSync('public/locales/fr/common.json', 'utf8')),
  horses: JSON.parse(fs.readFileSync('public/locales/fr/horses.json', 'utf8')),
  members: JSON.parse(fs.readFileSync('public/locales/fr/members.json', 'utf8')),
  planning: JSON.parse(fs.readFileSync('public/locales/fr/planning.json', 'utf8')),
  stocks: JSON.parse(fs.readFileSync('public/locales/fr/stocks.json', 'utf8')),
  finances: JSON.parse(fs.readFileSync('public/locales/fr/finances.json', 'utf8')),
  admin: JSON.parse(fs.readFileSync('public/locales/fr/admin.json', 'utf8')),
  showcase: JSON.parse(fs.readFileSync('public/locales/fr/showcase.json', 'utf8'))
};

function resolveKey(nsList, keyStr) {
  let ns = nsList[0] || 'common';
  let k = keyStr;
  if (keyStr.includes(':')) {
    const parts = keyStr.split(':');
    ns = parts[0];
    k = parts[1];
  }
  const order = [ns, 'common', 'horses', 'members', 'stocks', 'planning', 'finances', 'admin', 'showcase'];
  
  function getVal(obj, p) {
    if (!obj) return undefined;
    const parts = p.split('.');
    let cur = obj;
    for (const part of parts) {
      if (cur && typeof cur === 'object' && part in cur) cur = cur[part];
      else return undefined;
    }
    return cur;
  }

  for (const n of order) {
    const val = getVal(locales[n], k);
    if (val !== undefined && typeof val === 'string') return val;
  }
  return null;
}

const report = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  
  // Namespace
  const nsMatch = content.match(/useTranslation\(\s*(\[[^\]]+\]|['"][^'"]+['"])/);
  let nsList = ['common'];
  if (nsMatch) {
    try {
      const raw = nsMatch[1].replace(/'/g, '"');
      nsList = raw.startsWith('[') ? JSON.parse(raw) : [JSON.parse(raw)];
    } catch (e) {}
  }

  // Find all <select ... > ... </select>
  const selectRegex = /<select[\s\S]*?<\/select>/g;
  let match;
  while ((match = selectRegex.exec(content)) !== null) {
    const selectBlock = match[0];
    const optionRegex = /<option[^>]*>([\s\S]*?)<\/option>/g;
    let optMatch;
    while ((optMatch = optionRegex.exec(selectBlock)) !== null) {
      const optInner = optMatch[1].trim();
      // Check if optInner has t('...')
      const tMatch = optInner.match(/t\(['"]([^'"]+)['"](?:\s*,\s*\{[^}]*defaultValue:\s*['"]([^'"]+)['"][^}]*\})?\)/);
      const fallbackMatch = optInner.match(/\|\|\s*['"]([^'"]+)['"]/);
      
      let displayText = optInner;
      let rawKey = null;
      let resolved = null;
      
      if (tMatch) {
        rawKey = tMatch[1];
        resolved = resolveKey(nsList, rawKey);
        const defaultValue = tMatch[2];
        const orFallback = fallbackMatch ? fallbackMatch[1] : null;
        displayText = resolved || defaultValue || orFallback || rawKey;
      }
      
      // Determine if displayText is in english or is raw key
      const isRawKey = rawKey && !resolved && !tMatch[2] && (!fallbackMatch || displayText === rawKey);
      const isEnglish = /\b(male|female|gelding|mare|stallion|active|inactive|resting|retired|injured|healthy|sick|club|private|event|competition|stage|cash|check|transfer|card|deposit|pending|completed|paid|unpaid)\b/i.test(displayText) && !/\b(en activité|au repos|en soins|retraité|mâle|femelle|hongre|étalon|particulier|espèce|virement|chèque|carte)\b/i.test(displayText);

      report.push({
        file: path.relative('src', file),
        optInner,
        rawKey,
        resolved,
        displayText,
        isRawKey,
        isEnglish
      });
    }
  }
}

console.log('=== TOTAL OPTIONS ANALYZED:', report.length);
const rawKeys = report.filter(r => r.isRawKey);
const englishOptions = report.filter(r => r.isEnglish);

console.log(`\n=== RAW KEYS IN SELECT OPTIONS (${rawKeys.length}):`);
rawKeys.forEach(r => console.log(`  ${r.file} -> key: "${r.rawKey}" | text: "${r.displayText}"`));

console.log(`\n=== ENGLISH SELECT OPTIONS (${englishOptions.length}):`);
englishOptions.forEach(r => console.log(`  ${r.file} -> key: "${r.rawKey}" | resolved: "${r.resolved}" | text: "${r.displayText}"`));
