const fs = require('fs');

// Correct French translations for all auto-generated admin keys
const frFixMap = {
  'admin.abbreviation': 'Abréviation',
  'admin.abbreviationPlaceholder': 'Ex: G5',
  'admin.activeLevel': 'Niveau actif',
  'admin.adjustSearchHint': 'Essayez de modifier vos critères de recherche.',
  'admin.allLevels': 'Tous les niveaux',
  'admin.allRoles': 'Tous les rôles',
  'admin.allSituations': 'Toutes les situations',
  'admin.allStatuses': 'Tous les statuts',
  'admin.attentive': 'Attentif',
  'admin.behavior': 'Comportement',
  'admin.calm': 'Calme',
  'admin.descriptionContextual': 'Description contextuelle',
  'admin.descriptionPlaceholder': 'Décrivez ce niveau...',
  'admin.disabled': 'Désactivé',
  'admin.dressage': 'Dressage',
  'admin.editLevel': 'Modifier le niveau',
  'admin.enabled': 'Activé',
  'admin.feedingExample': 'Ex: 2L Granulés + Foin',
  'admin.feedingHistory': 'Historique alimentaire',
  'admin.generalTemperament': 'Tempérament général',
  'admin.levelNamePlaceholder': 'Ex: Galop 5',
  'admin.levelSaved': 'Niveau enregistré avec succès.',
  'admin.levelsLoadedSuccess': 'Niveaux par défaut chargés avec succès.',
  'admin.loadingError': 'Erreur lors du chargement des données.',
  'admin.multiCriteriaFilters': 'Filtres multi-critères',
  'admin.newLevel': 'Nouveau niveau',
  'admin.newNote': 'Nouvelle note',
  'admin.next': 'Suivant',
  'admin.nextCheckDate': 'Prochaine échéance',
  'admin.nutritionalAdvice': 'Conseils nutritionnels',
  'admin.nutritionalNotes': 'Notes nutritionnelles',
  'admin.pdfGenerationError': 'Erreur de génération PDF.',
  'admin.previous': 'Précédent',
  'admin.recentNotes': 'Notes récentes',
  'admin.resetFilters': 'Réinitialiser les filtres',
  'admin.role': 'Rôle',
  'admin.sessionsThisMonth': 'Séances ce mois-ci',
  'admin.situation': 'Situation',
  'admin.sociable': 'Sociable',
  'admin.sortBy': 'Trier par',
  'admin.stable': 'Stable',
  'admin.unpaidDetected': 'Impayé détecté',
  'admin.updateFeeding': 'Mettre à jour',
  'admin.noPhoneFound': 'Aucun numéro trouvé',
};

// Read the FR admin.json file
let frData = JSON.parse(fs.readFileSync('public/locales/fr/admin.json', 'utf8'));
let enData = JSON.parse(fs.readFileSync('public/locales/en/admin.json', 'utf8'));

console.log('=== Correction des valeurs FR et EN dans admin.json ===\n');

let frFixed = 0;
let enFixed = 0;

for (const [fullKey, frValue] of Object.entries(frFixMap)) {
  // Remove 'admin.' prefix to navigate within the admin object
  const key = fullKey.replace('admin.', '');
  
  // Fix FR
  if (frData.admin && key in frData.admin) {
    const oldFr = frData.admin[key];
    if (oldFr !== frValue && !/[éèêëàâùûüôîïç]/.test(oldFr) && oldFr === oldFr.charAt(0).toUpperCase() + oldFr.slice(1)) {
      frData.admin[key] = frValue;
      console.log('  FR: "' + oldFr + '" → "' + frValue + '"');
      frFixed++;
    }
  }
  
  // Check EN - also verify it's proper English
  if (enData.admin && key in enData.admin) {
    // If the EN value looks like the auto-derived FR-English (no French but not real English either)
    // or if it's identical to the old FR value, fix it
    const enVal = enData.admin[key];
    // Correct English translations
    const enMap = {
      'abbreviation': 'Abbreviation',
      'abbreviationPlaceholder': 'e.g. G5',
      'activeLevel': 'Active level',
      'adjustSearchHint': 'Try adjusting your search criteria.',
      'allLevels': 'All levels',
      'allRoles': 'All roles',
      'allSituations': 'All situations',
      'allStatuses': 'All statuses',
      'attentive': 'Attentive',
      'behavior': 'Behavior',
      'calm': 'Calm',
      'descriptionContextual': 'Contextual description',
      'descriptionPlaceholder': 'Describe this level...',
      'disabled': 'Disabled',
      'dressage': 'Dressage',
      'editLevel': 'Edit level',
      'enabled': 'Enabled',
      'feedingExample': 'e.g. 2L Pellets + Hay',
      'feedingHistory': 'Feeding history',
      'generalTemperament': 'General temperament',
      'levelNamePlaceholder': 'e.g. Galop 5',
      'levelSaved': 'Level saved successfully.',
      'levelsLoadedSuccess': 'Default levels loaded successfully.',
      'loadingError': 'Error loading data.',
      'multiCriteriaFilters': 'Multi-criteria filters',
      'newLevel': 'New level',
      'newNote': 'New note',
      'next': 'Next',
      'nextCheckDate': 'Next check date',
      'nutritionalAdvice': 'Nutritional advice',
      'nutritionalNotes': 'Nutritional notes',
      'pdfGenerationError': 'Error generating PDF.',
      'previous': 'Previous',
      'recentNotes': 'Recent notes',
      'resetFilters': 'Reset filters',
      'role': 'Role',
      'sessionsThisMonth': 'Sessions this month',
      'situation': 'Situation',
      'sociable': 'Sociable',
      'sortBy': 'Sort by',
      'stable': 'Stable',
      'unpaidDetected': 'Unpaid detected',
      'updateFeeding': 'Update feeding',
      'noPhoneFound': 'No phone number found',
    };
    
    if (key in enMap && enVal !== enMap[key]) {
      console.log('  EN: "' + enVal + '" → "' + enMap[key] + '"');
      enData.admin[key] = enMap[key];
      enFixed++;
    }
  }
}

// Write updated files
fs.writeFileSync('public/locales/fr/admin.json', JSON.stringify(frData, null, 2) + '\n', 'utf8');
fs.writeFileSync('public/locales/en/admin.json', JSON.stringify(enData, null, 2) + '\n', 'utf8');

console.log('\nFR corrigées: ' + frFixed);
console.log('EN corrigées: ' + enFixed);

// Now check other namespaces
console.log('\n=== Vérification des autres namespaces ===\n');

const nss = ['common', 'dashboard', 'horses', 'members', 'modals', 'planning', 'showcase'];
const englishPattern = /^[A-Z][a-z]+ [A-Z]/; // Detects "Word Word" pattern (likely English camelCase split)

for (const ns of nss) {
  try {
    const f = JSON.parse(fs.readFileSync('public/locales/fr/' + ns + '.json', 'utf8'));
    let found = 0;
    
    function checkEnglish(obj, prefix) {
      for (const [k, v] of Object.entries(obj)) {
        const fullK = prefix ? prefix + '.' + k : k;
        if (typeof v === 'object' && v !== null) {
          checkEnglish(v, fullK);
        } else if (typeof v === 'string' && /^[A-Z]/.test(v)) {
          // Check if it looks like auto-derived English (multiple words, first letter capitalized, no French)
          // But only if it's a newly generated key (from deriveFR) - skip keys with French chars
          if (/^[A-Z][a-z]+ [a-z]/.test(v) && !/[éèêëàâùûüôîïç]/i.test(v) && !/^(Tous|Toutes|Filtres|Réinit|Nouveau|Nouvelle|Note|Suivant|Précédent|Rôle|Situation|Sociable|Calme|Attentif|Dressage|Stable|Paiement)/.test(v)) {
            console.log('  [' + ns + '] ' + fullK + ' = "' + v + '"');
            found++;
          }
        }
      }
    }
    
    checkEnglish(f, '');
    if (found === 0) {
      console.log('  [' + ns + '] ✅ Aucune valeur anglaise détectée');
    }
  } catch(e) {
    console.log('  [' + ns + '] Erreur: ' + e.message);
  }
}
