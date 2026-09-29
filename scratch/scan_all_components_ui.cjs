const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git')) {
        results = results.concat(walk(file));
      }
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

const files = walk('src/components');
const issues = [];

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

  // 1. Check placeholders
  const placeholderRegex = /placeholder=\s*(?:\{([^}]+)\}|['"]([^'"]+)['"])/g;
  let phMatch;
  while ((phMatch = placeholderRegex.exec(content)) !== null) {
    const expr = phMatch[1];
    const literal = phMatch[2];
    if (literal) {
      // Check if literal is in English or looks like instructional text
      if (/\b(enter|type|select|choose|search here|e\.g\.|placeholder)\b/i.test(literal)) {
        issues.push({ file, type: 'ENGLISH_OR_BAD_PLACEHOLDER_LITERAL', val: literal });
      }
    } else if (expr) {
      // Check if expr uses t(...)
      const tM = expr.match(/t\(\s*['"]([^'"]+)['"](?:\s*,\s*\{[^}]*defaultValue:\s*['"]([^'"]+)['"][^}]*\})?\)/);
      const orFallback = expr.match(/\|\|\s*['"]([^'"]+)['"]/);
      if (tM) {
        const k = tM[1];
        const def = tM[2];
        const res = resolveKey(nsList, k);
        const effective = res || def || (orFallback ? orFallback[1] : null) || k;
        if (!res && !def && !orFallback) {
          issues.push({ file, type: 'MISSING_PLACEHOLDER_TRANSLATION', key: k });
        } else if (effective && /\b(enter|search here|select|choose|e\.g\.|placeholder)\b/i.test(effective)) {
          issues.push({ file, type: 'ENGLISH_PLACEHOLDER_VALUE', key: k, val: effective });
        }
      }
    }
  }

  // 2. Check <option> values and text
  const optRegex = /<option[^>]*>([\s\S]*?)<\/option>/g;
  let oMatch;
  while ((oMatch = optRegex.exec(content)) !== null) {
    const text = oMatch[1].trim();
    if (text.startsWith('{') && text.endsWith('}')) {
      const inner = text.slice(1, -1).trim();
      const tM = inner.match(/t\(\s*['"]([^'"]+)['"](?:\s*,\s*\{[^}]*defaultValue:\s*['"]([^'"]+)['"][^}]*\})?\)/);
      const orFallback = inner.match(/\|\|\s*['"]([^'"]+)['"]/);
      if (tM) {
        const k = tM[1];
        const def = tM[2];
        const res = resolveKey(nsList, k);
        const effective = res || def || (orFallback ? orFallback[1] : null) || k;
        if (!res && !def && !orFallback) {
          issues.push({ file, type: 'MISSING_OPTION_TRANSLATION', key: k });
        } else if (effective && ['Card', 'Breed', 'Male', 'Female', 'Gelding', 'Mare', 'Stallion', 'Active', 'Inactive', 'Resting', 'Retired', 'Injured', 'Healthy', 'Sick'].includes(effective)) {
          issues.push({ file, type: 'ENGLISH_OPTION_VALUE', key: k, val: effective });
        }
      }
    } else {
      // Hardcoded option text
      if (['Male', 'Female', 'Gelding', 'Mare', 'Stallion', 'Active', 'Inactive', 'Resting', 'Retired', 'Injured', 'Healthy', 'Sick', 'Card', 'Cash', 'Transfer', 'Check'].includes(text)) {
        issues.push({ file, type: 'HARDCODED_ENGLISH_OPTION', val: text });
      }
    }
  }
});

console.log('=== ISSUES FOUND ACROSS ALL COMPONENTS:', issues.length);
issues.forEach(iss => console.log(JSON.stringify(iss)));
