const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');
const translations = {
  fr: { role_tuteur: 'Tuteur' },
  en: { role_tuteur: 'Guardian' },
  ar: { role_tuteur: 'ولي الأمر' },
  de: { role_tuteur: 'Erziehungsberechtigter' },
  es: { role_tuteur: 'Tutor' },
  it: { role_tuteur: 'Tutore' },
};

const LANGUAGES = ['fr', 'en', 'ar', 'de', 'es', 'it'];
let totalAdded = 0;

console.log('═══ Adding role_tuteur to all languages ═══\n');

for (const lang of LANGUAGES) {
  const filePath = path.join(LOCALES_DIR, lang, 'common.json');
  if (!fs.existsSync(filePath)) {
    console.log(`  ${lang}: SKIP (file not found)`);
    continue;
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const value = translations[lang]?.role_tuteur;

  if (!data.role_tuteur) {
    data.role_tuteur = value;
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    console.log(`  ${lang}: +role_tuteur = "${value}"`);
    totalAdded++;
  } else {
    console.log(`  ${lang}: already exists = "${data.role_tuteur}"`);
  }
}

console.log(`\nTotal: ${totalAdded}/${LANGUAGES.length} files updated`);
