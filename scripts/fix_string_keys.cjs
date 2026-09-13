/**
 * Fix: restore string values for keys that were accidentally turned into objects
 * by the previous merge script.
 *
 * Affected: dashboard, horses, planning (were strings, now objects)
 */
const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');

// Original string values per language (reconstructed from the original common.json)
const ORIGINAL_STRINGS = {
  fr: { dashboard: "Tableau de Bord", horses: "La Cavalerie", planning: "Le Calendrier" },
  en: { dashboard: "Dashboard", horses: "Horses", planning: "Calendar" },
  ar: { dashboard: "لوحة القيادة", horses: "الخيول", planning: "الجدول الزمني" },
  es: { dashboard: "Panel", horses: "Caballos", planning: "Planificación" },
  de: { dashboard: "Dashboard", horses: "Pferde", planning: "Planung" },
  it: { dashboard: "Dashboard", horses: "Cavalli", planning: "Pianificazione" },
};

function isObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function fixLanguage(lang) {
  const commonPath = path.join(LOCALES_DIR, lang, 'common.json');
  if (!fs.existsSync(commonPath)) return;

  const common = JSON.parse(fs.readFileSync(commonPath, 'utf-8'));
  const originals = ORIGINAL_STRINGS[lang];
  if (!originals) {
    console.log(`  No known originals for ${lang}, skipping`);
    return;
  }

  let fixed = false;
  for (const [key, strValue] of Object.entries(originals)) {
    if (isObj(common[key])) {
      // This key was incorrectly turned into an object
      // Restore it as a string
      common[key] = strValue;
      console.log(`  ✓ Restored ${key} → "${strValue}"`);
      fixed = true;
    } else if (common[key] === strValue) {
      // Already correct
      console.log(`  - ${key} already correct`);
    } else if (common[key] === undefined) {
      // Missing key, add it
      common[key] = strValue;
      console.log(`  + Added missing ${key} → "${strValue}"`);
      fixed = true;
    } else {
      console.log(`  ? ${key} = "${common[key]}" (unknown state)`);
    }
  }

  if (fixed) {
    fs.writeFileSync(commonPath, JSON.stringify(common, null, 2), 'utf-8');
    console.log(`  => Updated ${lang}/common.json`);
  }
}

const languages = fs.readdirSync(LOCALES_DIR).filter(f =>
  fs.statSync(path.join(LOCALES_DIR, f)).isDirectory()
);

console.log('=== Fix broken string keys ===\n');
for (const lang of languages) {
  console.log(`\n[${lang}]:`);
  fixLanguage(lang);
}

console.log('\n=== Done ===');
