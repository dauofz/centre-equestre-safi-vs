const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') && !file.endsWith('.test.tsx')) {
      results.push(file);
    }
  });
  return results;
}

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

const dirsToCheck = ['src/components/modals', 'src/components/admin', 'src/components/horses', 'src/components/planning', 'src/components/stocks', 'src/components/members'];

let allProblems = [];

dirsToCheck.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = walk(dir);
  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const nsMatch = content.match(/useTranslation\(\s*(\[[^\]]+\]|['"][^'"]+['"])/);
    let nsList = ['common'];
    if (nsMatch) {
      try {
        const raw = nsMatch[1].replace(/'/g, '"');
        nsList = raw.startsWith('[') ? JSON.parse(raw) : [JSON.parse(raw)];
      } catch (e) {}
    }

    // Match all t('key' ...)
    const regex = /\bt\(\s*['"]([^'"]+)['"](?:\s*,\s*\{[^}]*defaultValue:\s*['"]([^'"]+)['"][^}]*\})?/g;
    let m;
    while ((m = regex.exec(content)) !== null) {
      const key = m[1];
      const defaultValue = m[2];
      const resolved = resolveKey(nsList, key);
      
      if (!resolved && !defaultValue) {
        allProblems.push({ file, key, issue: 'UNRESOLVED_NO_DEFAULT', nsList });
      } else if (resolved) {
        // check if resolved is English or raw key
        if (/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_.-]+$/.test(resolved) || /^[A-Z0-9_]+(\.[A-Z0-9_]+)+$/.test(resolved)) {
          allProblems.push({ file, key, issue: 'RESOLVED_TO_RAW_KEY: ' + resolved, nsList });
        } else if (/\b(card|breed|healthy|injured|resting|retired|active|inactive)\b/i.test(resolved) && resolved.length < 15) {
          allProblems.push({ file, key, issue: 'RESOLVED_TO_ENGLISH: ' + resolved, nsList });
        }
      }
    }
  });
});

console.log('=== TOTAL MODAL & PANEL TRANSLATION ISSUES FOUND:', allProblems.length);
allProblems.forEach(p => {
  console.log(`[${p.issue}] in ${p.file}: t('${p.key}') (ns: ${p.nsList.join(',')})`);
});
