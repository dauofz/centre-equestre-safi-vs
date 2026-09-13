const fs = require('fs');
const path = require('path');

console.log('=== SCRIPT DE CORRECTION COMPLÈTE DES FUITES I18N ===\n');

// ═══════════════════════════════════════════════════
// 1. CHARGER LES FICHIERS RUNTIME
// ═══════════════════════════════════════════════════

function loadJson(lang, ns) {
  const filePath = `public/locales/${lang}/${ns}.json`;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch(e) {
    console.log(`  ⚠️  Can't read ${filePath}`);
    return {};
  }
}

function saveJson(lang, ns, data) {
  const filePath = `public/locales/${lang}/${ns}.json`;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`  ✅ ${filePath} saved`);
}

// ═══════════════════════════════════════════════════
// 2. FIX 1: AJOUTER LES CLÉS FR MANQUANTES
// ═══════════════════════════════════════════════════

console.log('--- FIX 1: Missing FR static keys ---\n');

// Keys to add to fr/common.json
const frCommonKeys = {
  "app.savedCount": "{{count}} enregistré(s)",
  "app.failureCount": "{{count}} échec(s)",
  "editModeEnabled": "Mode édition activé",
  "editModeDisabled": "Mode édition désactivé",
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
  "unsavedChangesDesc": "Vous avez des modifications non sauvegardées.",
  "app.orderUpdated": "Ordre mis à jour",
  "app.undo": "Annuler",
  // dashboard.* keys that don't exist in any namespace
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
  "dashboard.noCriticalAlerts": "Aucune alerte critique"
};

// Keys to add to fr/admin.json
const frAdminKeys = {
  "confirmPaymentMessage": "Confirmez-vous la réception de ce paiement ?",
  "globalEvaluation": "Évaluation générale",
  "specificBehaviors": "Comportements spécifiques",
  "autoWaterStatus": "Statut de l'abreuvoir automatique",
  "lastModified": "Dernière modification",
  "modifiedBy": "Modifié par"
};

// Add to common.json
const frCommon = loadJson('fr', 'common');
let commonAddCount = 0;
for (const [key, value] of Object.entries(frCommonKeys)) {
  if (!(key in frCommon)) {
    frCommon[key] = value;
    commonAddCount++;
  }
}
saveJson('fr', 'common', frCommon);
console.log(`  Added ${commonAddCount} keys to fr/common.json\n`);

// Add to admin.json
const frAdmin = loadJson('fr', 'admin');
let adminAddCount = 0;
for (const [key, value] of Object.entries(frAdminKeys)) {
  if (!(key in frAdmin)) {
    frAdmin[key] = value;
    adminAddCount++;
  }
}
saveJson('fr', 'admin', frAdmin);
console.log(`  Added ${adminAddCount} keys to fr/admin.json\n`);

// ═══════════════════════════════════════════════════
// 3. FIX 2: AJOUTER LES 10 CLÉS ADMIN MANQUANTES À ES/DE/IT/AR
// ═══════════════════════════════════════════════════

console.log('--- FIX 2: Missing admin keys in ES/DE/IT/AR ---\n');

const adminKeysToAdd = {
  horsesSynced: null,
  resetData: null,
  resetConfirmMessage: null,
  yesDeleteAll: null,
  noAddOnly: null,
  dbCleanedSeeded: null,
  dataAddedSuccess: null,
  permissionError: null,
  actionRefused: null,
  langDistinction: null
};

// Copy FR values as reference
for (const k of Object.keys(adminKeysToAdd)) {
  if (k in frAdmin) {
    adminKeysToAdd[k] = frAdmin[k];
  }
}

// Translations for each language
const adminTranslations = {
  en: {
    horsesSynced: "Cavalry synchronized successfully",
    resetData: "Data Reset",
    resetConfirmMessage: "Do you want to erase everything before adding default data, or simply add missing data?",
    yesDeleteAll: "Yes, delete all",
    noAddOnly: "No, add only",
    dbCleanedSeeded: "Database reset and seeded successfully",
    dataAddedSuccess: "Data added successfully",
    permissionError: "Access denied: Check your security rules.",
    actionRefused: "Action refused: insufficient permissions.",
    langDistinction: "Enable or disable each language for the admin panel or public showcase."
  },
  es: {
    horsesSynced: "Caballería sincronizada con éxito",
    resetData: "Restablecimiento de datos",
    resetConfirmMessage: "¿Desea borrar todo antes de agregar datos predeterminados, o simplemente agregar los datos faltantes?",
    yesDeleteAll: "Sí, borrar todo",
    noAddOnly: "No, agregar solo",
    dbCleanedSeeded: "Base de datos restablecida y poblada con éxito",
    dataAddedSuccess: "Datos agregados con éxito",
    permissionError: "Acceso denegado: Verifique sus reglas de seguridad.",
    actionRefused: "Acción rechazada: permisos insuficientes.",
    langDistinction: "Active o desactive cada idioma para el panel de administración o la vitrina pública."
  },
  de: {
    horsesSynced: "Pferdebestand erfolgreich synchronisiert",
    resetData: "Datenzurücksetzung",
    resetConfirmMessage: "Möchten Sie alles löschen, bevor Sie Standarddaten hinzufügen, oder nur fehlende Daten hinzufügen?",
    yesDeleteAll: "Ja, alles löschen",
    noAddOnly: "Nein, nur hinzufügen",
    dbCleanedSeeded: "Datenbank zurückgesetzt und erfolgreich befüllt",
    dataAddedSuccess: "Daten erfolgreich hinzugefügt",
    permissionError: "Zugriff verweigert: Überprüfen Sie Ihre Sicherheitsregeln.",
    actionRefused: "Aktion verweigert: unzureichende Berechtigungen.",
    langDistinction: "Aktivieren oder deaktivieren Sie jede Sprache für das Admin-Panel oder die öffentliche Vitrine."
  },
  it: {
    horsesSynced: "Cavalleria sincronizzata con successo",
    resetData: "Reimpostazione dati",
    resetConfirmMessage: "Vuoi cancellare tutto prima di aggiungere i dati predefiniti, o semplicemente aggiungere i dati mancanti?",
    yesDeleteAll: "Sì, cancella tutto",
    noAddOnly: "No, aggiungi solo",
    dbCleanedSeeded: "Database reimpostato e popolato con successo",
    dataAddedSuccess: "Dati aggiunti con successo",
    permissionError: "Accesso negato: verifica le regole di sicurezza.",
    actionRefused: "Azione rifiutata: permessi insufficienti.",
    langDistinction: "Attiva o disattiva ogni lingua per il pannello di amministrazione o la vetrina pubblica."
  },
  ar: {
    horsesSynced: "تمت مزامنة الخيول بنجاح",
    resetData: "إعادة تعيين البيانات",
    resetConfirmMessage: "هل تريد مسح كل شيء قبل إضافة البيانات الافتراضية، أم إضافة البيانات المفقودة فقط؟",
    yesDeleteAll: "نعم، احذف الكل",
    noAddOnly: "لا، أضف فقط",
    dbCleanedSeeded: "تمت إعادة تعيين قاعدة البيانات وملؤها بنجاح",
    dataAddedSuccess: "تمت إضافة البيانات بنجاح",
    permissionError: "تم رفض الوصول: تحقق من قواعد الأمان الخاصة بك.",
    actionRefused: "تم رفض الإجراء: صلاحيات غير كافية.",
    langDistinction: "قم بتمكين أو تعطيل كل لغة للوحة الإدارة أو الواجهة العامة."
  }
};

for (const lang of ['es', 'de', 'it', 'ar']) {
  const admin = loadJson(lang, 'admin');
  let count = 0;
  for (const [key, value] of Object.entries(adminTranslations[lang] || adminTranslations.en)) {
    if (!(key in admin)) {
      admin[key] = value;
      count++;
    }
  }
  if (count > 0) {
    saveJson(lang, 'admin', admin);
    console.log(`  Added ${count} keys to ${lang}/admin.json`);
  } else {
    console.log(`  ${lang}/admin.json: all keys already present`);
  }
}
console.log('');

// ═══════════════════════════════════════════════════
// 4. FIX 3: CORRIGER LES TRADUCTIONS CORROMPUES
// ═══════════════════════════════════════════════════

console.log('--- FIX 3: Corrupted translations ---\n');

const correctTranslations = {
  en: {
    lang_note_fr: "French is the base language and cannot be disabled.",
    language_management_desc: "Enable available languages for your clients.",
    lang_note_sync: "Enabling a language will make it immediately visible in the selection menu for all users."
  },
  es: {
    lang_note_fr: "El francés es el idioma base y no se puede desactivar.",
    language_management_desc: "Active los idiomas disponibles para sus clientes.",
    lang_note_sync: "Activar un idioma lo hará visible inmediatamente en el menú de selección para todos los usuarios."
  },
  de: {
    lang_note_fr: "Französisch ist die Basissprache und kann nicht deaktiviert werden.",
    language_management_desc: "Aktivieren Sie verfügbare Sprachen für Ihre Kunden.",
    lang_note_sync: "Durch Aktivieren einer Sprache wird sie sofort im Auswahlmenü für alle Benutzer sichtbar."
  },
  it: {
    lang_note_fr: "Il francese è la lingua di base e non può essere disattivata.",
    language_management_desc: "Attiva le lingue disponibili per i tuoi clienti.",
    lang_note_sync: "L'attivazione di una lingua la renderà immediatamente visibile nel menu di selezione per tutti gli utenti."
  },
  ar: {
    lang_note_fr: "الفرنسية هي اللغة الأساسية ولا يمكن تعطيلها.",
    language_management_desc: "قم بتمكين اللغات المتاحة لعملائك.",
    lang_note_sync: "سيؤدي تمكين لغة ما إلى جعلها مرئية فورًا في قائمة الاختيار لجميع المستخدمين."
  }
};

for (const lang of ['en', 'es', 'de', 'it', 'ar']) {
  const common = loadJson(lang, 'common');
  let fixCount = 0;
  for (const [key, correctValue] of Object.entries(correctTranslations[lang])) {
    if (key in common) {
      const current = common[key];
      // Check if corrupted (contains French text mixed with target language)
      if (current !== correctValue) {
        console.log(`  ${lang}/common.json: Fixing ${key}`);
        console.log(`    Was: ${current.substring(0, 80)}`);
        console.log(`    Now: ${correctValue.substring(0, 80)}`);
        common[key] = correctValue;
        fixCount++;
      }
    } else {
      common[key] = correctValue;
      fixCount++;
      console.log(`  ${lang}/common.json: Adding ${key} = ${correctValue.substring(0, 60)}`);
    }
  }
  if (fixCount > 0) saveJson(lang, 'common', common);
  console.log(`  ${lang}/common.json: ${fixCount} fixes applied`);
}

console.log('\n=== CORRECTIONS TERMINÉES ===');
console.log(`- fr/common.json: +${commonAddCount} keys`);
console.log(`- fr/admin.json: +${adminAddCount} keys`);
console.log(`- es/de/it/ar admin.json: +10 keys each (missing keys added)`);
console.log(`- en/es/de/it/ar common.json: corrupted translations fixed`);
