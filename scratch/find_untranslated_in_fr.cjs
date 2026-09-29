const fs = require('fs');
const path = require('path');

const frDir = 'public/locales/fr';
const enDir = 'public/locales/en';

const files = fs.readdirSync(frDir).filter(f => f.endsWith('.json'));

const identicalToEn = [];

function checkObject(frObj, enObj, filePath, prefix = '') {
  for (const [k, frVal] of Object.entries(frObj)) {
    const enVal = enObj ? enObj[k] : undefined;
    const currentPath = prefix ? `${prefix}.${k}` : k;
    if (typeof frVal === 'string') {
      if (typeof enVal === 'string' && frVal === enVal && frVal.length > 2) {
        // Exclude common universal acronyms/names
        const allowed = ['MAD', 'CES', 'SMS', 'URL', 'PDF', 'ICE', 'RIB', 'IBAN', 'BIC', 'SIREN', 'SIRET', 'Safi', 'Faris', 'WhatsApp', 'Email', 'Date', 'Total', 'Club', 'Paddock', 'Box', 'Actions', 'Description'];
        if (!allowed.includes(frVal)) {
          identicalToEn.push({ file: filePath, path: currentPath, value: frVal });
        }
      }
    } else if (typeof frVal === 'object' && frVal !== null) {
      checkObject(frVal, typeof enVal === 'object' ? enVal : {}, filePath, currentPath);
    }
  }
}

for (const file of files) {
  const fr = JSON.parse(fs.readFileSync(path.join(frDir, file), 'utf8'));
  const enPath = path.join(enDir, file);
  const en = fs.existsSync(enPath) ? JSON.parse(fs.readFileSync(enPath, 'utf8')) : {};
  checkObject(fr, en, file);
}

console.log('=== IDENTICAL KEYS BETWEEN FR AND EN (WHERE FR IS PROBABLY UNTRANSLATED) ===');
console.log('Total found:', identicalToEn.length);
identicalToEn.forEach(item => {
  console.log(`${item.file} -> ${item.path}: "${item.value}"`);
});
