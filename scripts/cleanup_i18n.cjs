/**
 * Nettoyage des fichiers namespace i18n
 * 1. Supprime les fichiers namespace non chargés (modals.json, dashboard.json)
 * 2. Aplatit les fichiers namespace chargés (supprime le wrapper imbriqué)
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');

// Namespaces chargés par i18n.ts
const LOADED_NS = ['common', 'horses', 'members', 'finances', 'stocks', 'planning', 'admin', 'showcase'];

// Fichiers à supprimer (namespace non chargé, contenu déjà dans common.json)
const TO_DELETE = ['modals.json', 'dashboard.json'];

function isObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function processLanguage(lang) {
  const langDir = path.join(LOCALES_DIR, lang);
  if (!fs.existsSync(langDir)) return;

  // 1. Supprimer les fichiers orphelins
  for (const file of TO_DELETE) {
    const fp = path.join(langDir, file);
    if (fs.existsSync(fp)) {
      fs.unlinkSync(fp);
      console.log(`  [DELETE] ${lang}/${file}`);
    }
  }

  // 2. Aplatir les fichiers namespace chargés (sauf common.json)
  for (const ns of LOADED_NS) {
    if (ns === 'common') continue;
    const fp = path.join(langDir, `${ns}.json`);
    if (!fs.existsSync(fp)) continue;

    const content = JSON.parse(fs.readFileSync(fp, 'utf-8'));

    // Si le fichier a un wrapper (ex: { "planning": { ... } }), l'aplatir
    if (isObj(content[ns]) && Object.keys(content).length === 1) {
      // Le wrapper est le seul contenu → remplacer par son contenu
      fs.writeFileSync(fp, JSON.stringify(content[ns], null, 2), 'utf-8');
      console.log(`  [FLATTEN] ${lang}/${ns}.json (removed wrapper)`);
    } else if (isObj(content[ns])) {
      // Le wrapper existe MAIS il y a aussi d'autres clés → extraire le wrapper et merger
      const inner = content[ns];
      delete content[ns];
      const merged = { ...content, ...inner };
      fs.writeFileSync(fp, JSON.stringify(merged, null, 2), 'utf-8');
      console.log(`  [MERGE] ${lang}/${ns}.json (merged wrapper with root keys)`);
    }
  }
}

const languages = fs.readdirSync(LOCALES_DIR).filter(f =>
  fs.statSync(path.join(LOCALES_DIR, f)).isDirectory()
);

console.log('=== Cleanup i18n namespace files ===\n');
for (const lang of languages) {
  console.log(`\n[${lang}]:`);
  processLanguage(lang);
}

console.log('\n=== Done ===');
