/**
 * Script de correction : merge les fichiers de namespace dans common.json
 *
 * Problème : les composants utilisent t('modals.xxx') → namespace 'common'
 * mais les clés sont éparpillées dans des fichiers namespace jamais chargés,
 * ou avec un niveau d'imbrication incorrect.
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');

const NAMESPACE_MAP = {
  'modals': 'modals',
  'planning': 'planning',
  'stocks': 'stocks',
  'finances': 'finances',
  'horses': 'horses',
  'members': 'members',
  'showcase': 'showcase',
  'dashboard': 'dashboard',
  'admin': 'admin',
};

function isObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function deepMerge(target, source) {
  if (!isObj(target) || !isObj(source)) return target;
  for (const key of Object.keys(source)) {
    if (isObj(source[key])) {
      if (!isObj(target[key])) {
        target[key] = {};
      }
      deepMerge(target[key], source[key]);
    } else {
      if (!(key in target)) {
        target[key] = source[key];
      }
    }
  }
  return target;
}

function extractModalsKeys(content) {
  const result = {};
  for (const [key, value] of Object.entries(content)) {
    if (key === 'modals' && isObj(value)) continue;
    result[key] = value;
  }
  return result;
}

function processLanguage(lang) {
  const langDir = path.join(LOCALES_DIR, lang);
  const commonPath = path.join(langDir, 'common.json');

  if (!fs.existsSync(commonPath)) {
    console.log(`  skipping ${lang} (no common.json)`);
    return;
  }

  let common = JSON.parse(fs.readFileSync(commonPath, 'utf-8'));
  let totalNew = 0;

  for (const [nsFile, destKey] of Object.entries(NAMESPACE_MAP)) {
    const nsPath = path.join(langDir, `${nsFile}.json`);
    if (!fs.existsSync(nsPath)) continue;

    const nsContent = JSON.parse(fs.readFileSync(nsPath, 'utf-8'));

    // Extraire le contenu sans wrapper
    let unwrapped;
    if (nsFile === 'modals') {
      unwrapped = extractModalsKeys(nsContent);
    } else if (isObj(nsContent[nsFile])) {
      unwrapped = nsContent[nsFile];
    } else {
      unwrapped = nsContent;
    }

    if (!isObj(unwrapped) || Object.keys(unwrapped).length === 0) continue;

    // Merger dans common sous la clé de destination
    if (!isObj(common[destKey])) common[destKey] = {};
    const before = Object.keys(common[destKey]).length;
    deepMerge(common[destKey], unwrapped);
    const after = Object.keys(common[destKey]).length;
    const added = after - before;
    if (added > 0) {
      console.log(`  + ${nsFile}.json -> common.${destKey}: ${added} new keys`);
      totalNew += added;
    }

    // Cas spécial: merger le sous-objet "modals" dans common.modals
    const modalsSource = isObj(nsContent[nsFile]) ? nsContent[nsFile].modals : nsContent.modals;
    if (isObj(modalsSource) && Object.keys(modalsSource).length > 0) {
      if (!isObj(common.modals)) common.modals = {};
      const mb = Object.keys(common.modals).length;
      deepMerge(common.modals, modalsSource);
      const ma = Object.keys(common.modals).length;
      if (ma > mb) {
        console.log(`  + ${nsFile}.json > modals -> common.modals: ${ma - mb} new keys`);
        totalNew += ma - mb;
      }
    }
  }

  if (totalNew > 0) {
    fs.writeFileSync(commonPath, JSON.stringify(common, null, 2), 'utf-8');
    console.log(`  => Updated ${lang}/common.json (${totalNew} new keys)`);
  } else {
    console.log(`  => ${lang}/common.json up to date`);
  }
}

const languages = fs.readdirSync(LOCALES_DIR).filter(f =>
  fs.statSync(path.join(LOCALES_DIR, f)).isDirectory()
);

console.log('=== Merge i18n: namespace -> common.json ===\n');
for (const lang of languages) {
  console.log(`\n[${lang}]:`);
  processLanguage(lang);
}

console.log('\n=== Done ===');
