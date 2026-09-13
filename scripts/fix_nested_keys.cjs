const fs = require('fs');

console.log('=== FIX: Convert flat dotted keys to nested objects ===\n');

// Load current FR common.json
const frCommon = JSON.parse(fs.readFileSync('public/locales/fr/common.json', 'utf8'));

// Identify and remove flat dotted keys, organize into nested structure
const appKeys = {};
const dashboardKeys = {};
const standaloneKeys = {};

const allNewKeys = {
  // app.* keys
  "app.savedCount": "{{count}} enregistré(s)",
  "app.failureCount": "{{count}} échec(s)",
  "app.sectionsSaved": "Sections enregistrées",
  "app.savedShort": "Enregistré",
  "app.failedShort": "Échec",
  "app.orderRestored": "Ordre restauré",
  "app.restoreError": "Erreur de restauration",
  "app.widthChanged": "Largeur modifiée",
  "app.resizeError": "Erreur de redimensionnement",
  "app.unsavedNotification": "Modifications non enregistrées",
  "app.shortcutHint": "Raccourci clavier",
  "app.reorderError": "Erreur de réorganisation",
  "app.orderUpdated": "Ordre mis à jour",
  "app.undo": "Annuler",
  // dashboard.* keys
  "dashboard.seedTitle": "Initialisation des données",
  "dashboard.seedWarning": "Attention : cette opération peut modifier les données existantes",
  "dashboard.seedAdd": "Ajouter des données",
  "dashboard.seedSuccess": "Données ajoutées avec succès",
  "dashboard.seedError": "Erreur lors de l'ajout",
  "dashboard.seedFailed": "Échec de l'opération",
  "dashboard.strategicBoard": "Tableau de bord stratégique",
  "dashboard.searchCockpit": "Rechercher dans le cockpit",
  "dashboard.generatingIntelligence": "Génération des indicateurs...",
  "dashboard.ecosystemInit": "Initialisation de l'écosystème",
  "dashboard.kpiReorderable": "KPI réorganisables par glisser-déposer",
  "dashboard.columns": "Colonnes",
  "dashboard.analysisCenter": "Centre d'analyse",
  "dashboard.strategicPilot": "Pilotage stratégique",
  "dashboard.keyIndicators": "Indicateurs clés",
  "dashboard.revenue": "Revenus",
  "dashboard.globalExpenses": "Dépenses globales",
  "dashboard.operatingResult": "Résultat d'exploitation",
  "dashboard.exportReport": "Exporter le rapport",
  "dashboard.finances": "Finances",
  "dashboard.activity": "Activité",
  "dashboard.riders": "Cavaliers",
  "dashboard.cavalry": "Cavalerie",
  "dashboard.stocks": "Stocks",
  "dashboard.operations": "Opérations",
  "dashboard.goToFullCockpit": "Accéder au cockpit complet",
  "dashboard.requiredActions": "Actions requises",
  "dashboard.priorities": "Priorités",
  "dashboard.financeFilter": "Filtre financier",
  "dashboard.underControl": "Sous contrôle",
  "dashboard.noCriticalAlerts": "Aucune alerte critique",
  // Standalone flat keys (no dots — these are fine as flat)
  "editModeEnabled": "Mode édition activé",
  "editModeDisabled": "Mode édition désactivé",
  "unsavedChangesDesc": "Vous avez des modifications non sauvegardées."
};

// Remove flat dotted keys and build nested structures
for (const [key, value] of Object.entries(allNewKeys)) {
  // Remove from flat key space if it was added
  if (key in frCommon) {
    delete frCommon[key];
    console.log(`  Removed flat key: ${key}`);
  }
  
  // Build nested structure
  const parts = key.split('.');
  if (parts.length > 1) {
    // Nested key like app.savedCount → app: { savedCount }
    let current = parts.length === 2 && parts[0] === 'app' ? appKeys :
                 parts.length === 2 && parts[0] === 'dashboard' ? dashboardKeys : null;
    if (current) {
      const subKey = parts[1];
      if (!current[parts[0]]) current[parts[0]] = {};
      current[parts[0]][subKey] = value;
    }
  } else {
    standaloneKeys[key] = value;
  }
}

// Add nested objects to frCommon
// Merge app keys
if (!frCommon.app) frCommon.app = {};
Object.assign(frCommon.app, appKeys.app || {});
console.log(`  Added nested "app" object with ${Object.keys(appKeys.app || {}).length} subkeys`);

// Merge dashboard keys
if (!frCommon.dashboard) frCommon.dashboard = {};
Object.assign(frCommon.dashboard, dashboardKeys.dashboard || {});
console.log(`  Added nested "dashboard" object with ${Object.keys(dashboardKeys.dashboard || {}).length} subkeys`);

// Add standalone flat keys
for (const [key, value] of Object.entries(standaloneKeys)) {
  if (!(key in frCommon)) {
    frCommon[key] = value;
    console.log(`  Added flat key: ${key}`);
  }
}

// Save
fs.writeFileSync('public/locales/fr/common.json', JSON.stringify(frCommon, null, 2) + '\n', 'utf8');

console.log('\n✅ fr/common.json updated with nested structure');

// Also fix "seeded" → "initialized" in EN admin.json
const enAdmin = JSON.parse(fs.readFileSync('public/locales/en/admin.json', 'utf8'));
if (enAdmin.dbCleanedSeeded === "Database reset and seeded successfully") {
  enAdmin.dbCleanedSeeded = "Database reset and initialized successfully";
  fs.writeFileSync('public/locales/en/admin.json', JSON.stringify(enAdmin, null, 2) + '\n', 'utf8');
  console.log('✅ Fixed EN admin.json: "seeded" → "initialized"');
}

// Verify the fix
const verify = JSON.parse(fs.readFileSync('public/locales/fr/common.json', 'utf8'));
console.log(`\nVerification:`);
console.log(`  app.savedCount →`, verify.app?.savedCount ? '✅ Nested' : '❌ Missing');
console.log(`  dashboard.seedTitle →`, verify.dashboard?.seedTitle ? '✅ Nested' : '❌ Missing');
console.log(`  editModeEnabled →`, verify.editModeEnabled ? '✅ Flat' : '❌ Missing');
