const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');
const translations = {
  fr: { navDashboard: 'Tableau de Bord' },
  en: { navDashboard: 'Dashboard' },
  ar: { navDashboard: 'لوحة القيادة' },
  de: { navDashboard: 'Dashboard' },
  es: { navDashboard: 'Panel de control' },
  it: { navDashboard: 'Dashboard' },
};

const LANGUAGES = ['fr', 'en', 'ar', 'de', 'es', 'it'];
let totalAdded = 0;

console.log('═══ Adding navDashboard to all languages ═══\n');

for (const lang of LANGUAGES) {
  const filePath = path.join(LOCALES_DIR, lang, 'common.json');
  if (!fs.existsSync(filePath)) {
    console.log(`  ${lang}: SKIP (file not found)`);
    continue;
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const value = translations[lang]?.navDashboard;

  if (!data.navDashboard) {
    data.navDashboard = value;
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    console.log(`  ${lang}: +navDashboard = "${value}"`);
    totalAdded++;
  } else {
    console.log(`  ${lang}: already exists = "${data.navDashboard}"`);
  }
}

console.log(`\nTotal: ${totalAdded}/${LANGUAGES.length} files updated`);
