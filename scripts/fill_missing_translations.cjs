const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');
const LANGUAGES = ['fr', 'en', 'ar', 'de', 'es', 'it'];

// ─── Missing keys from the audit ───

// Common namespace: static keys (non-dynamic)
const MISSING_COMMON_KEYS = {
  fr: {
    // Auth
    authErrorGeneric: "Erreur d'authentification. Veuillez réessayer.",

    // Dashboard section
    'dashboard.action': 'Action',
    'dashboard.activeMembers': 'Membres actifs',
    'dashboard.adult': 'Adulte',
    'dashboard.all': 'Tout',
    'dashboard.display': 'Affichage',
    'dashboard.exportJson': 'Exporter en JSON',
    'dashboard.finance': 'Finances',
    'dashboard.galop': 'Galop',
    'dashboard.health': 'Santé',
    'dashboard.identity': 'Identité',
    'dashboard.importCsv': 'Importer CSV',
    'dashboard.kpiTitle': 'Indicateurs clés',
    'dashboard.level': 'Niveau',
    'dashboard.maintenance': 'Maintenance',
    'dashboard.maintenanceSubtitle': 'Actions de maintenance de la base de données',
    'dashboard.memberDirectory': 'Annuaire des membres',
    'dashboard.memberQuote': 'Devis',
    'dashboard.memberSubtitle': 'Gestion des adhérents et cavaliers',
    'dashboard.memberSummary': 'Résumé',
    'dashboard.minor': 'Mineur',
    'dashboard.noAlerts': 'Aucune alerte',
    'dashboard.pendingMembers': 'Membres en attente',
    'dashboard.searchMemberPlaceholder': 'Rechercher un membre...',
    'dashboard.seedData': 'Générer des données de test',
    'dashboard.seeding': 'Génération en cours...',
    'dashboard.stock': 'Stock',
    'dashboard.type': 'Type',
    'dashboard.wipeBeforeSeed': 'Effacer avant de générer',

    // Planning section
    'planning.addLesson': 'Ajouter une séance',
    'planning.cancelBooking': 'Annuler la réservation',
    'planning.confirmBooking': 'Confirmer la réservation',
    'planning.mesSeances': 'Mes séances',
    'planning.minLevel': 'Niveau min.',
    'planning.noLessonsFound': 'Aucune séance trouvée',
    'planning.places': 'places',
    'planning.searchLesson': 'Rechercher une séance...',
    'planning.sessionsCount': 'séances',
    'planning.modals.date': 'Date',
    'planning.modals.duration': 'Durée (minutes)',
    'planning.modals.durationPlaceholder': 'Ex: 60',
    'planning.modals.instructor': 'Moniteur',
    'planning.modals.lessonTitlePlaceholder': 'Ex: Dressage débutant',
    'planning.modals.lessonType': 'Type de séance',
    'planning.modals.lessonTypeClub': 'Club',
    'planning.modals.lessonTypeEvent': 'Événement',
    'planning.modals.lessonTypePrivate': 'Particulier',
    'planning.modals.lessonTypeStage': 'Stage',
    'planning.modals.levelRequired': 'Niveau requis',
    'planning.modals.maxRiders': 'Cavaliers max.',
    'planning.modals.maxRidersPlaceholder': 'Ex: 8',
    'planning.modals.planningHelp': 'Conseil : remplissez les champs obligatoires marqués d\'un astérisque.',
    'planning.modals.selectInstructor': 'Sélectionner un moniteur',
    'planning.modals.startTime': 'Heure de début',
    'planning.modals.title': 'Détails de la séance',

    // Stock categories
    'stockCat.alimentation': 'Alimentation',
    'stockCat.litiere': 'Litière',
    'stockCat.sellerie': 'Sellerie',
    'stockCat.soins': 'Soins',
    'stockCat.pansage': 'Pansage',
    'stockCat.horsewear': 'Horsewear',
    'stockCat.entretien': 'Entretien',
    'stockCat.clotures': 'Clôtures',
    'stockCat.pret': 'Prêt',
    'stockCat.revente': 'Revente',

    // Horse status dynamic keys
    'horses.status_active': 'Actif',
    'horses.status_resting': 'Au repos',
    'horses.status_injured': 'Blessé',
    'horses.status_retired': 'Retraité',

    // Member status dynamic keys
    'status_pending': 'En attente',
    'status_suspended': 'Suspendu',
    'status_inactive': 'Inactif',
    'status_archived': 'Archivé',

    // Transaction status dynamic keys
    'status_draft': 'Brouillon',
    'status_paid': 'Payé',
    'status_partial': 'Partiel',
    'status_overdue': 'En retard',
    'status_cancelled': 'Annulé',
    'status_unpaid': 'Impayé',
    'status_refunded': 'Remboursé',

    // Transaction type dynamic keys
    'type_invoice': 'Facture',
    'type_payment': 'Paiement',
    'type_expense': 'Dépense',
    'type_quote': 'Devis',
    'type_credit_note': 'Avoir',

    // Other missing static keys
    addRecord: 'Ajouter un enregistrement',
    'configInProgressDesc': 'Cette section est en cours de configuration',
    'configInProgressTitle': 'Configuration en cours',
    confirm_archive_msg: 'Êtes-vous sûr de vouloir archiver cet élément ?',
    confirm_delete_msg: 'Êtes-vous sûr de vouloir supprimer cet élément ?',
    createdSuccessfully: 'Créé avec succès',
    defaultLessonDesc: 'Description de la séance par défaut',
    deletedSuccessfully: 'Supprimé avec succès',
    discipline: 'Discipline',
    exploreServices: 'Découvrir nos services',
    followUpEval: 'Évaluation de suivi',
    getStarted: 'Commencer',
    ignoreChanges: 'Ignorer les modifications',
    ignoreForNow: 'Ignorer pour le moment',
    import: 'Importer',
    initialEval: 'Évaluation initiale',
    items: 'Éléments',
    loadingErrorTitle: 'Erreur de chargement',
    loadingExperience: 'Chargement de l\'expérience...',
    name: 'Nom',
    nextSlide: 'Suivant',
    noDocumentsUploaded: 'Aucun document téléchargé',
    prev: 'Précédent',
    prevSlide: 'Précédent',
    progress: 'Progression',
    sectionActivated: 'Section activée',
    sectionDeactivated: 'Section désactivée',
    sectionLabel: 'Section',
    showMore: 'Afficher plus',
    sinceLabel: 'Depuis',
    slide: 'Diapositive',
    sort_capacity: 'Capacité',
    understood: 'Compris',
    unsavedChangesTitle: 'Modifications non enregistrées',
    updatedSuccessfully: 'Mis à jour avec succès',
    type: 'Type',
  }
};

const MISSING_SHOWCASE_KEYS = {
  fr: {
    'admin.vitrine.selectType': 'Choisir un type de section',
    'sectionLabel': 'Section',
  }
};

// ─── English translations ───

const MISSING_COMMON_KEYS_en = {
  authErrorGeneric: "Authentication error. Please try again.",
  'dashboard.action': 'Action',
  'dashboard.activeMembers': 'Active members',
  'dashboard.adult': 'Adult',
  'dashboard.all': 'All',
  'dashboard.display': 'Display',
  'dashboard.exportJson': 'Export JSON',
  'dashboard.finance': 'Finance',
  'dashboard.galop': 'Galop',
  'dashboard.health': 'Health',
  'dashboard.identity': 'Identity',
  'dashboard.importCsv': 'Import CSV',
  'dashboard.kpiTitle': 'Key indicators',
  'dashboard.level': 'Level',
  'dashboard.maintenance': 'Maintenance',
  'dashboard.maintenanceSubtitle': 'Database maintenance actions',
  'dashboard.memberDirectory': 'Member directory',
  'dashboard.memberQuote': 'Quote',
  'dashboard.memberSubtitle': 'Member and rider management',
  'dashboard.memberSummary': 'Summary',
  'dashboard.minor': 'Minor',
  'dashboard.noAlerts': 'No alerts',
  'dashboard.pendingMembers': 'Pending members',
  'dashboard.searchMemberPlaceholder': 'Search a member...',
  'dashboard.seedData': 'Generate test data',
  'dashboard.seeding': 'Generating...',
  'dashboard.stock': 'Stock',
  'dashboard.type': 'Type',
  'dashboard.wipeBeforeSeed': 'Wipe before generating',
  'planning.addLesson': 'Add a session',
  'planning.cancelBooking': 'Cancel booking',
  'planning.confirmBooking': 'Confirm booking',
  'planning.mesSeances': 'My sessions',
  'planning.minLevel': 'Min. level',
  'planning.noLessonsFound': 'No sessions found',
  'planning.places': 'places',
  'planning.searchLesson': 'Search a session...',
  'planning.sessionsCount': 'sessions',
  'planning.modals.date': 'Date',
  'planning.modals.duration': 'Duration (minutes)',
  'planning.modals.durationPlaceholder': 'Ex: 60',
  'planning.modals.instructor': 'Instructor',
  'planning.modals.lessonTitlePlaceholder': 'Ex: Beginner dressage',
  'planning.modals.lessonType': 'Session type',
  'planning.modals.lessonTypeClub': 'Club',
  'planning.modals.lessonTypeEvent': 'Event',
  'planning.modals.lessonTypePrivate': 'Private',
  'planning.modals.lessonTypeStage': 'Training camp',
  'planning.modals.levelRequired': 'Required level',
  'planning.modals.maxRiders': 'Max riders',
  'planning.modals.maxRidersPlaceholder': 'Ex: 8',
  'planning.modals.planningHelp': 'Tip: fill in required fields marked with an asterisk.',
  'planning.modals.selectInstructor': 'Select an instructor',
  'planning.modals.startTime': 'Start time',
  'planning.modals.title': 'Session details',
  'stockCat.alimentation': 'Feed',
  'stockCat.litiere': 'Bedding',
  'stockCat.sellerie': 'Tack',
  'stockCat.soins': 'Care',
  'stockCat.pansage': 'Grooming',
  'stockCat.horsewear': 'Horsewear',
  'stockCat.entretien': 'Maintenance',
  'stockCat.clotures': 'Fencing',
  'stockCat.pret': 'Loan',
  'stockCat.revente': 'Resale',
  'horses.status_active': 'Active',
  'horses.status_resting': 'Resting',
  'horses.status_injured': 'Injured',
  'horses.status_retired': 'Retired',
  'status_pending': 'Pending',
  'status_suspended': 'Suspended',
  'status_inactive': 'Inactive',
  'status_archived': 'Archived',
  'status_draft': 'Draft',
  'status_paid': 'Paid',
  'status_partial': 'Partial',
  'status_overdue': 'Overdue',
  'status_cancelled': 'Cancelled',
  'status_unpaid': 'Unpaid',
  'status_refunded': 'Refunded',
  'type_invoice': 'Invoice',
  'type_payment': 'Payment',
  'type_expense': 'Expense',
  'type_quote': 'Quote',
  'type_credit_note': 'Credit note',
  addRecord: 'Add record',
  'configInProgressDesc': 'This section is being configured',
  'configInProgressTitle': 'Configuration in progress',
  confirm_archive_msg: 'Are you sure you want to archive this item?',
  confirm_delete_msg: 'Are you sure you want to delete this item?',
  createdSuccessfully: 'Created successfully',
  defaultLessonDesc: 'Default session description',
  deletedSuccessfully: 'Deleted successfully',
  discipline: 'Discipline',
  exploreServices: 'Discover our services',
  followUpEval: 'Follow-up evaluation',
  getStarted: 'Get started',
  ignoreChanges: 'Ignore changes',
  ignoreForNow: 'Ignore for now',
  import: 'Import',
  initialEval: 'Initial evaluation',
  items: 'Items',
  loadingErrorTitle: 'Loading error',
  loadingExperience: 'Loading experience...',
  name: 'Name',
  nextSlide: 'Next',
  noDocumentsUploaded: 'No documents uploaded',
  prev: 'Previous',
  prevSlide: 'Previous',
  progress: 'Progress',
  sectionActivated: 'Section activated',
  sectionDeactivated: 'Section deactivated',
  sectionLabel: 'Section',
  showMore: 'Show more',
  sinceLabel: 'Since',
  slide: 'Slide',
  sort_capacity: 'Capacity',
  understood: 'Understood',
  unsavedChangesTitle: 'Unsaved changes',
  updatedSuccessfully: 'Updated successfully',
  type: 'Type',
};

const MISSING_SHOWCASE_KEYS_en = {
  'admin.vitrine.selectType': 'Choose a section type',
  'sectionLabel': 'Section',
};

// ─── Helper: deep merge into JSON ───

function addMissingKeys(filePath, keysToAdd) {
  if (!fs.existsSync(filePath)) {
    console.log(`  SKIP (file not found): ${filePath}`);
    return 0;
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(content);
  let added = 0;

  for (const [key, value] of Object.entries(keysToAdd)) {
    // Dotted keys like 'dashboard.action' need to be split into nested objects
    const parts = key.split('.');
    let current = data;

    // Navigate to the parent object
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!current[part] || typeof current[part] !== 'object') {
        current[part] = {};
      }
      current = current[part];
    }

    const lastKey = parts[parts.length - 1];
    if (!(lastKey in current)) {
      current[lastKey] = value;
      added++;
    } else if (typeof current[lastKey] === 'object' && current[lastKey] !== null) {
      // Key exists as an object but should be a string - skip (don't overwrite)
      console.log(`  WARN: ${key} is an object (${typeof current[lastKey]}), not overwriting`);
    }
  }

  if (added > 0) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    console.log(`  ${filePath}: +${added} keys`);
  } else {
    console.log(`  ${filePath}: no new keys`);
  }

  return added;
}

// ─── MAIN ───

console.log('═══ Adding missing common.json keys ═══\n');
for (const lang of LANGUAGES) {
  const filePath = path.join(LOCALES_DIR, lang, 'common.json');
  let keysToAdd;
  if (lang === 'en') {
    keysToAdd = MISSING_COMMON_KEYS_en;
  } else if (lang === 'fr') {
    keysToAdd = MISSING_COMMON_KEYS.fr;
  } else {
    // For other languages, use French as fallback
    keysToAdd = MISSING_COMMON_KEYS.fr;
  }
  addMissingKeys(filePath, keysToAdd);
}

console.log('\n═══ Adding missing showcase.json keys ═══\n');
for (const lang of LANGUAGES) {
  const filePath = path.join(LOCALES_DIR, lang, 'showcase.json');
  let keysToAdd;
  if (lang === 'en') {
    keysToAdd = MISSING_SHOWCASE_KEYS_en;
  } else {
    keysToAdd = MISSING_SHOWCASE_KEYS.fr;
  }
  addMissingKeys(filePath, keysToAdd);
}

console.log('\n═══ Done! ═══');
