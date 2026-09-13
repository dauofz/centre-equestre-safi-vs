/**
 * Audit i18n complet
 * 
 * Scanne le code source (.tsx, .ts) pour tous les appels t() et les compare
 * aux fichiers runtime public/locales/{lang}/{ns}.json
 * 
 * Usage: node scripts/audit_i18n_complete.cjs
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');
const LOCALES_DIR = path.join(PROJECT_ROOT, 'public', 'locales');

// Langues supportées
const LANGUAGES = ['fr', 'en', 'es', 'de', 'it', 'ar'];
// Tous les namespaces
const NAMESPACES = ['common', 'admin', 'horses', 'members', 'finances', 'planning', 'showcase', 'stocks'];
// Configuration i18n
const DEFAULT_NS = 'common';
const FALLBACK_NS = ['horses', 'members', 'finances', 'stocks', 'planning', 'admin', 'showcase'];

/**
 * Trouve tous les fichiers source .tsx et .ts dans src/
 */
function getAllSourceFiles(dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
      results.push(...getAllSourceFiles(fullPath));
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      // Skip test files and config files
      if (!entry.name.endsWith('.test.ts') && !entry.name.endsWith('.spec.ts') && !entry.name.endsWith('.d.ts')) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

/**
 * Extrait tous les appels t() du contenu d'un fichier
 */
function extractTCalls(content) {
  const calls = [];
  
  // Pattern pour t('key') — simple key (common namespace)
  const simplePattern = /t\(['"]([^'"]+)['"]\)/g;
  let match;
  while ((match = simplePattern.exec(content)) !== null) {
    const key = match[1];
    // Ignorer les clés dynamiques (celles qui contiennent des expressions complexes)
    if (!key.includes('${') && !key.includes('+')) {
      // Vérifier si c'est une clé avec namespace (contient un point)
      if (key.includes('.')) {
        const dotIdx = key.indexOf('.');
        const ns = key.substring(0, dotIdx);
        const actualKey = key.substring(dotIdx + 1);
        if (NAMESPACES.includes(ns)) {
          calls.push({ type: 'namespaced', namespace: ns, key: actualKey, original: key });
        } else {
          calls.push({ type: 'simple', namespace: DEFAULT_NS, key: key, original: key });
        }
      } else {
        calls.push({ type: 'simple', namespace: DEFAULT_NS, key: key, original: key });
      }
    }
  }

  // Pattern pour les clés dynamiques avec template literals: t(`prefix_${var}`)
  const templatePattern = /t\(`([^`$]+)(?:\$\{[^}]+\})?`\)/g;
  while ((match = templatePattern.exec(content)) !== null) {
    // Capturer la partie statique du template
    let template = match[1];
    // S'il y a des parties supplémentaires après ${}
    let restContent = content.substring(match.index + match[0].length);
    // On garde juste le préfixe pour analyse
    if (template.endsWith('_')) {
      template = template.slice(0, -1);
    }
    // Chercher la suite du template dans la même ligne
    const lineStart = content.lastIndexOf('\n', match.index) + 1;
    const lineEnd = content.indexOf('\n', match.index);
    const line = content.substring(lineStart, lineEnd >= 0 ? lineEnd : content.length);
    
    // Extraire les préfixes de clés dynamiques
    const dynamicMatches = line.matchAll(/t\(`([^`$]+)\$\{[^}]+\}`/g);
    for (const dm of dynamicMatches) {
      calls.push({ type: 'dynamic_prefix', namespace: DEFAULT_NS, prefix: dm[1], original: `\`${dm[1]}$\{...\}\`` });
    }
  }

  return calls;
}

/**
 * Charge un fichier JSON runtime
 */
function loadRuntimeFile(lang, ns) {
  const filePath = path.join(LOCALES_DIR, lang, `${ns}.json`);
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);
    return { exists: true, data };
  } catch (e) {
    return { exists: false, data: null, error: e.message };
  }
}

/**
 * Charge TOUS les fichiers runtime pour une langue donnée
 */
function loadAllRuntimeForLang(lang) {
  const result = {};
  for (const ns of NAMESPACES) {
    result[ns] = loadRuntimeFile(lang, ns);
  }
  return result;
}

/**
 * Vérifie si une clé existe dans les données JSON (supporte les clés imbriquées comme "modals.name")
 */
function keyExistsInData(data, key) {
  if (!data || typeof data !== 'object') return false;
  
  // Supporte les clés avec points (ex: "modals.name")
  if (key.includes('.')) {
    const parts = key.split('.');
    let current = data;
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        return false;
      }
    }
    return true;
  }
  
  return key in data;
}

/**
 * Compte le nombre total de clés dans un objet JSON (récursif, avec notation par points)
 */
function countKeys(data, prefix = '') {
  let count = 0;
  for (const [key, value] of Object.entries(data)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      count += countKeys(value, fullKey);
    } else {
      count++;
    }
  }
  return count;
}

/**
 * Liste toutes les clés d'un objet JSON (récursif, avec notation par points)
 */
function listAllKeys(data, prefix = '') {
  const keys = [];
  for (const [key, value] of Object.entries(data)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys.push(...listAllKeys(value, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────

console.log('╔══════════════════════════════════════════════════════════════════╗');
console.log('║         AUDIT COMPLET i18n — Appels t() vs Runtime JSON         ║');
console.log('╚══════════════════════════════════════════════════════════════════╝');
console.log('');

// 1. SCANNER LE CODE SOURCE
console.log('📁 Scan des fichiers source...');
const sourceFiles = getAllSourceFiles(SRC_DIR);
console.log(`   ${sourceFiles.length} fichiers .tsx/.ts trouvés`);

// Collecter TOUS les appels t()
const allTCalls = [];
for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const calls = extractTCalls(content);
  // Associer le fichier relatif
  const relPath = path.relative(PROJECT_ROOT, file);
  for (const call of calls) {
    call.file = relPath;
    allTCalls.push(call);
  }
}

// Agréger les appels uniques
const simpleCalls = new Map(); // key -> { files: Set, hasNamespace: bool, namespace: string }
const dynamicPrefixes = new Map(); // prefix -> Set<file>

for (const call of allTCalls) {
  if (call.type === 'simple' || call.type === 'namespaced') {
    const mapKey = call.namespace === DEFAULT_NS ? call.key : `${call.namespace}.${call.key}`;
    if (!simpleCalls.has(mapKey)) {
      simpleCalls.set(mapKey, {
        key: call.key,
        namespace: call.namespace,
        isNamespaced: call.type === 'namespaced',
        usedInFiles: new Set(),
        original: call.original,
      });
    }
    simpleCalls.get(mapKey).usedInFiles.add(call.file);
  } else if (call.type === 'dynamic_prefix') {
    if (!dynamicPrefixes.has(call.prefix)) {
      dynamicPrefixes.set(call.prefix, new Set());
    }
    dynamicPrefixes.get(call.prefix).add(call.file);
  }
}

console.log(`   ${simpleCalls.size} appels uniques t('key') trouvés`);
console.log(`   ${dynamicPrefixes.size} préfixes de clés dynamiques trouvés`);
console.log('');

// 2. ANALYSER LES FICHIERS RUNTIME
console.log('📂 Analyse des fichiers runtime (public/locales/{lang}/{ns}.json)...');

const langStats = {};
const missingByLang = {};
const runtimeKeysByLang = {};

for (const lang of LANGUAGES) {
  const runtime = loadAllRuntimeForLang(lang);
  const allRuntimeKeys = [];
  const keyCounts = {};
  
  for (const ns of NAMESPACES) {
    if (runtime[ns].exists) {
      const keys = listAllKeys(runtime[ns].data);
      allRuntimeKeys.push(...keys.map(k => `${ns}.${k}`));
      keyCounts[ns] = keys.length;
    } else {
      keyCounts[ns] = 0;
    }
  }
  
  runtimeKeysByLang[lang] = new Set(allRuntimeKeys);
  langStats[lang] = {
    keyCounts,
    totalKeys: allRuntimeKeys.length,
  };
  
  console.log(`   ${lang}: ${Object.entries(keyCounts).map(([ns, c]) => `${ns}=${c}`).join(', ')} total=${allRuntimeKeys.length}`);
}

// 3. COMPARER : Trouver les clés utilisées dans le code mais manquantes dans le runtime
console.log('');
console.log('🔍 Comparaison code source vs fichiers runtime...');
console.log('');

// Par langue
for (const lang of LANGUAGES) {
  const runtimeSet = runtimeKeysByLang[lang];
  const missing = [];
  const present = [];
  
  for (const [mapKey, info] of simpleCalls) {
    let runtimeKey;
    if (info.isNamespaced) {
      runtimeKey = `${info.namespace}.${info.key}`;
    } else {
      // Pour les clés simples (namespace common), on vérifie aussi via fallbackNS
      runtimeKey = `${DEFAULT_NS}.${info.key}`;
    }
    
    let found = runtimeSet.has(runtimeKey);
    
    // Si pas trouvé dans le namespace par défaut, chercher via fallbackNS
    if (!found && !info.isNamespaced) {
      for (const fbNs of FALLBACK_NS) {
        if (runtimeSet.has(`${fbNs}.${info.key}`)) {
          found = true;
          break;
        }
      }
    }
    
    if (!found) {
      missing.push({
        mapKey,
        ...info,
      });
    } else {
      present.push(mapKey);
    }
  }
  
  missingByLang[lang] = missing;
  
  console.log(`── ${lang.toUpperCase()} ──`);
  console.log(`   Clés utilisées dans le code : ${simpleCalls.size}`);
  console.log(`   Clés présentes dans runtime : ${present.length}`);
  console.log(`   Clés MANQUANTES              : ${missing.length}`);
  
  if (missing.length > 0) {
    console.log('');
    console.log(`   ⚠️  Clés manquantes (${missing.length}):`);
    
    // Grouper par namespace
    const byNs = {};
    for (const m of missing) {
      const ns = m.isNamespaced ? m.namespace : DEFAULT_NS;
      if (!byNs[ns]) byNs[ns] = [];
      byNs[ns].push(m);
    }
    
    for (const [ns, items] of Object.entries(byNs)) {
      console.log(`      [${ns}]`);
      for (const item of items) {
        const fileList = [...item.usedInFiles].slice(0, 3).join(', ');
        console.log(`        - ${item.original}`);
        console.log(`          📎 ${fileList}`);
      }
    }
  }
  console.log('');
}

// 4. RÉSUMÉ GLOBAL
console.log('╔══════════════════════════════════════════════════════════════════╗');
console.log('║                     RÉSUMÉ GLOBAL                               ║');
console.log('╚══════════════════════════════════════════════════════════════════╝');
console.log('');

console.log('📊 Clés manquantes par langue :');
for (const lang of LANGUAGES) {
  const count = missingByLang[lang]?.length || 0;
  const icon = count === 0 ? '✅' : count < 5 ? '⚠️' : '🔴';
  console.log(`   ${icon} ${lang}: ${count} clés manquantes`);
  if (count > 0) {
    // Afficher les détails
    for (const m of missingByLang[lang]) {
      console.log(`      └ ${m.original}`);
    }
  }
}

// 5. ANALYSE DES FUITES VISIBLES (clés manquantes dans FR qui est la fallback)
console.log('');
console.log('🔥 FUITES VISIBLES (clés manquantes dans fr — la langue de fallback) :');
console.log('   Ces clés afficheront leur nom en dur dans toutes les langues !');
console.log('');

const frMissing = missingByLang['fr'] || [];
if (frMissing.length === 0) {
  console.log('   ✅ Aucune fuite — toutes les clés sont présentes dans fr.');
} else {
  for (const m of frMissing) {
    const fileList = [...m.usedInFiles].slice(0, 2).join(', ');
    console.log(`   🔥 t('${m.original}') — utilisé dans ${fileList}`);
  }
}

// 6. ANALYSE DES FUITES PAR LANGUE NON-FR
console.log('');
console.log('🌍 Clés manquantes par langue (non-FR, tombent en fallback FR) :');
console.log('');

for (const lang of LANGUAGES) {
  if (lang === 'fr') continue;
  const missing = missingByLang[lang] || [];
  if (missing.length === 0) {
    console.log(`   ✅ ${lang}: complète`);
  } else {
    const missingKeys = missing.map(m => m.original).join(', ');
    console.log(`   ⚠️  ${lang}: ${missing.length} clés manquantes`);
    console.log(`      ${missingKeys}`);
  }
}

// 7. VÉRIFIER LES CLÉS PRÉSENTES DANS RUNTIME MAIS NON UTILISÉES DANS LE CODE
console.log('');
console.log('🧹 Clés présentes dans runtime mais non utilisées dans le code (gaspillage) :');
console.log('');

let totalUnused = 0;
for (const lang of LANGUAGES) {
  const runtimeSet = runtimeKeysByLang[lang];
  if (!runtimeSet) continue;
  
  const usedSet = new Set();
  for (const [mapKey, info] of simpleCalls) {
    if (info.isNamespaced) {
      usedSet.add(`${info.namespace}.${info.key}`);
    } else {
      usedSet.add(`${DEFAULT_NS}.${info.key}`);
    }
  }
  
  const unused = [];
  for (const runtimeKey of runtimeSet) {
    if (!usedSet.has(runtimeKey)) {
      unused.push(runtimeKey);
    }
  }
  
  if (unused.length > 0) {
    console.log(`   ${lang}: ${unused.length} clés inutilisées`);
    totalUnused += unused.length;
    // Afficher les 10 premières
    for (const key of unused.slice(0, 10)) {
      console.log(`      └ ${key}`);
    }
    if (unused.length > 10) {
      console.log(`      ... et ${unused.length - 10} autres`);
    }
  }
}
if (totalUnused === 0) {
  console.log('   ✅ Aucune clé inutilisée trouvée');
}

console.log('');
console.log('╔══════════════════════════════════════════════════════════════════╗');
console.log('║                     FIN DE L\'AUDIT                              ║');
console.log('╚══════════════════════════════════════════════════════════════════╝');
