const fs = require('fs');
const path = require('path');

// ===== DICTIONNAIRE FRANÇAIS =====
// Mots-clés → traductions françaises
const frWordMap = {
  // Mots simples
  name: 'Nom',
  title: 'Titre',
  desc: 'Description',
  description: 'Description',
  help: 'Aide',
  hint: 'Indice',
  placeholder: 'Exemple',
  label: 'Libellé',
  badge: 'Badge',
  anchor: 'Ancre',
  id: 'Identifiant',
  link: 'Lien',
  url: 'URL',
  image: 'Image',
  photo: 'Photo',
  media: 'Média',
  video: 'Vidéo',
  icon: 'Icône',
  cta: 'Bouton',
  action: 'Action',
  button: 'Bouton',
  field: 'Champ',
  tab: 'Onglet',
  section: 'Section',
  item: 'Élément',
  items: 'Éléments',
  list: 'Liste',
  grid: 'Grille',
  layout: 'Disposition',
  theme: 'Thème',
  style: 'Style',
  color: 'Couleur',
  font: 'Police',
  size: 'Taille',
  width: 'Largeur',
  height: 'Hauteur',
  align: 'Alignement',
  spacing: 'Espacement',
  margin: 'Marge',
  padding: 'Padding',
  border: 'Bordure',
  radius: 'Rayon',
  shadow: 'Ombre',
  opacity: 'Opacité',
  overlay: 'Voile',
  filter: 'Filtre',
  effect: 'Effet',
  animation: 'Animation',
  transition: 'Transition',
  duration: 'Durée',
  delay: 'Délai',
  speed: 'Vitesse',
  easing: 'Courbe',
  entry: 'Entrée',
  exit: 'Sortie',
  
  // Éléments d'interface
  status: 'Statut',
  state: 'État',
  type: 'Type',
  mode: 'Mode',
  category: 'Catégorie',
  family: 'Famille',
  group: 'Groupe',
  role: 'Rôle',
  level: 'Niveau',
  galop: 'Galop',
  
  // Entités
  member: 'Membre',
  members: 'Membres',
  horse: 'Cheval',
  horses: 'Chevaux',
  rider: 'Cavalier',
  instructor: 'Moniteur',
  manager: 'Gérant',
  secretary: 'Secrétaire',
  admin: 'Admin',
  administrator: 'Administrateur',
  user: 'Utilisateur',
  users: 'Utilisateurs',
  staff: 'Personnel',
  tutor: 'Tuteur',
  tuteur: 'Tuteur',
  owner: 'Propriétaire',
  client: 'Client',
  supplier: 'Fournisseur',
  tier: 'Tiers',
  company: 'Société',
  enterprise: 'Entreprise',
  person: 'Personne',
  physical: 'Physique',
  legal: 'Morale',
  student: 'Élève',
  child: 'Enfant',
  minor: 'Mineur',
  
  // Actions
  create: 'Créer',
  add: 'Ajouter',
  edit: 'Modifier',
  update: 'Mettre à jour',
  save: 'Enregistrer',
  delete: 'Supprimer',
  remove: 'Retirer',
  cancel: 'Annuler',
  confirm: 'Confirmer',
  validate: 'Valider',
  publish: 'Publier',
  saveDraft: 'Sauvegarder',
  reset: 'Réinitialiser',
  search: 'Rechercher',
  filter: 'Filtrer',
  sort: 'Trier',
  export: 'Exporter',
  import: 'Importer',
  download: 'Télécharger',
  upload: 'Télécharger',
  print: 'Imprimer',
  preview: 'Aperçu',
  view: 'Voir',
  show: 'Afficher',
  hide: 'Masquer',
  close: 'Fermer',
  open: 'Ouvrir',
  back: 'Retour',
  next: 'Suivant',
  previous: 'Précédent',
  
  // États
  active: 'Actif',
  inactive: 'Inactif',
  enabled: 'Activé',
  disabled: 'Désactivé',
  visible: 'Visible',
  hidden: 'Masqué',
  published: 'Publié',
  draft: 'Brouillon',
  pending: 'En attente',
  paid: 'Payé',
  unpaid: 'Impayé',
  overdue: 'En retard',
  refunded: 'Remboursé',
  completed: 'Terminé',
  cancelled: 'Annulé',
  confirmed: 'Confirmé',
  success: 'Succès',
  error: 'Erreur',
  warning: 'Avertissement',
  info: 'Information',
  loading: 'Chargement',
  empty: 'Vide',
  noData: 'Aucune donnée',
  notFound: 'Non trouvé',
  required: 'Obligatoire',
  optional: 'Optionnel',
  
  // Valeurs
  all: 'Tous',
  toutes: 'Toutes',
  none: 'Aucun',
  aucune: 'Aucune',
  other: 'Autre',
  others: 'Autres',
  custom: 'Personnalisé',
  default: 'Par défaut',
  standard: 'Standard',
  normal: 'Normal',
  critical: 'Critique',
  high: 'Élevé',
  medium: 'Moyen',
  low: 'Faible',
  
  // Temps
  date: 'Date',
  time: 'Heure',
  start: 'Début',
  end: 'Fin',
  duration: 'Durée',
  today: "Aujourd'hui",
  tomorrow: 'Demain',
  yesterday: 'Hier',
  now: 'Maintenant',
  schedule: 'Planning',
  calendar: 'Calendrier',
  
  // Finance
  amount: 'Montant',
  price: 'Prix',
  cost: 'Coût',
  total: 'Total',
  tax: 'Taxe',
  tva: 'TVA',
  ht: 'HT',
  ttc: 'TTC',
  discount: 'Remise',
  deposit: 'Acompte',
  balance: 'Solde',
  invoice: 'Facture',
  payment: 'Paiement',
  transaction: 'Transaction',
  revenue: 'Revenu',
  expense: 'Dépense',
  budget: 'Budget',
  
  // Communication
  email: 'Email',
  phone: 'Téléphone',
  address: 'Adresse',
  city: 'Ville',
  zip: 'Code postal',
  country: 'Pays',
  website: 'Site web',
  social: 'Réseau social',
  message: 'Message',
  notification: 'Notification',
  alert: 'Alerte',
  reminder: 'Rappel',
  
  // Chevaux
  breed: 'Race',
  coat: 'Robe',
  sex: 'Sexe',
  male: 'Mâle',
  female: 'Femelle',
  gelding: 'Hongre',
  sire: 'Père',
  dam: 'Mère',
  microchip: 'Puce',
  passport: 'Passeport',
  height: 'Taille',
  weight: 'Poids',
  age: 'Âge',
  health: 'Santé',
  vaccine: 'Vaccin',
  treatment: 'Traitement',
  care: 'Soins',
  feeding: 'Alimentation',
  training: 'Travail',
  behavior: 'Comportement',
  temperament: 'Tempérament',
  sociable: 'Sociable',
  calm: 'Calme',
  attentif: 'Attentif',
  dressage: 'Dressage',
  jumping: 'Obstacle',
  obstacle: 'Obstacle',
  longe: 'Longe',
  cross: 'Cross',
  
  // Stock
  stock: 'Stock',
  quantity: 'Quantité',
  unit: 'Unité',
  threshold: 'Seuil',
  inventory: 'Inventaire',
  location: 'Emplacement',
  supplier: 'Fournisseur',
  batch: 'Lot',
  expiry: 'Expiration',
  
  // Divers
  note: 'Note',
  notes: 'Notes',
  info: 'Information',
  details: 'Détails',
  summary: 'Résumé',
  config: 'Configuration',
  settings: 'Paramètres',
  preferences: 'Préférences',
  options: 'Options',
  permissions: 'Permissions',
  access: 'Accès',
  security: 'Sécurité',
  authentication: 'Authentification',
  authorization: 'Autorisation',
  settings: 'Paramètres',
};

// Suffixes composés → traductions
const frSuffixMap = {
  Help: 'Aide',
  Hint: 'Indice',
  Label: 'Libellé',
  Placeholder: 'Exemple',
  Title: 'Titre',
  Desc: 'Description',
  Description: 'Description',
  Name: 'Nom',
  Type: 'Type',
  Status: 'Statut',
  Role: 'Rôle',
  Level: 'Niveau',
  Section: 'Section',
  Tab: 'Onglet',
  Field: 'Champ',
  Badge: 'Badge',
  Note: 'Note',
  Notes: 'Notes',
  Filter: 'Filtre',
  Filters: 'Filtres',
  Cta: 'Bouton',
  Link: 'Lien',
  Id: 'Identifiant',
  Url: 'URL',
  Format: 'Format',
  Color: 'Couleur',
  Theme: 'Thème',
  Style: 'Style',
  Image: 'Image',
  Photo: 'Photo',
  Media: 'Média',
  Video: 'Vidéo',
  Icon: 'Icône',
  Action: 'Action',
  Button: 'Bouton',
  Email: 'Email',
  Phone: 'Téléphone',
  Address: 'Adresse',
  City: 'Ville',
  Amount: 'Montant',
  Price: 'Prix',
  Total: 'Total',
  Date: 'Date',
  Time: 'Heure',
  Duration: 'Durée',
  Level: 'Niveau',
  GalopLevel: 'Niveau Galop',
  Abbreviation: 'Abréviation',
  LevelName: 'Nom du niveau',
  Contextual: 'Contextuelle',
  SortBy: 'Trier par',
  MultiCriteria: 'Multi-critères',
  AllLevels: 'Tous les niveaux',
  AllRoles: 'Tous les rôles',
  AllStatuses: 'Tous les statuts',
  AllSituations: 'Toutes les situations',
  NoLevel: 'Aucun niveau',
  ResetFilters: 'Réinitialiser les filtres',
  NoLevelConfigured: 'Aucun niveau configuré',
  LoadDefaults: 'Charger les valeurs par défaut',
  NewLevel: 'Nouveau niveau',
  EditLevel: 'Modifier le niveau',
  ActiveLevel: 'Niveau actif',
  FullLabel: 'Libellé complet',
  DescriptionContextual: 'Description contextuelle',
  AbbreviationPlaceholder: 'Exemple abréviation',
  LevelNamePlaceholder: 'Exemple nom du niveau',
  DescriptionPlaceholder: 'Exemple description',
  ActiveLevel: 'Niveau actif',
  GalopReference: 'Référentiel Galop',
  ManageGalopLevels: 'Gérer les niveaux de Galop',
  LoadDefaultLevels: 'Charger les niveaux par défaut',
  LevelsLoadedSuccess: 'Niveaux chargés avec succès',
  LevelSaved: 'Niveau enregistré',
  PdfGeneration: 'Génération PDF',
  MarkAsPaid: 'Marquer comme payé',
  ValidatePayment: 'Valider le paiement',
  ConfirmPayment: 'Confirmer le paiement',
  PaymentReceived: 'Paiement reçu',
  ReminderNeeded: 'Relance nécessaire',
  ToVerify: 'À vérifier',
  FeedingExample: 'Exemple alimentation',
  FeedingHistory: 'Historique alimentaire',
  UpdateFeeding: 'Mettre à jour',
  NutritionalNotes: 'Notes nutritionnelles',
  NutritionalAdvice: 'Conseils nutritionnels',
  CurrentStable: 'Écurie actuelle',
  LastModified: 'Dernière modification',
  NewNote: 'Nouvelle note',
  GeneralTemperament: 'Tempérament général',
  AttentionPoints: 'Points d\'attention',
  RecentNotes: 'Notes récentes',
  NoNote: 'Aucune note',
  RecordSession: 'Enregistrer une séance',
  SessionsThisMonth: 'Séances du mois',
  TotalTime: 'Temps total',
  NoSessionNotes: 'Aucune note de séance',
  AssessSkills: 'Évaluer les compétences',
  NoRecentAssessment: 'Aucune évaluation récente',
  UnpaidDetected: 'Impayé détecté',
  AdjustSearchHint: 'Ajustez vos critères de recherche',
  IsUnpaid: 'Est impayé',
};

// Traduction intelligente d'une clé camelCase/snake_case → français
function translateKeyToFrench(key) {
  // Vérifier d'abord les composés
  for (const [suffix, fr] of Object.entries(frSuffixMap)) {
    if (key === suffix || key.endsWith(suffix)) {
      const prefix = key.slice(0, -suffix.length);
      if (prefix === '') return fr;
      // Traduire le préfixe
      const prefixTranslated = translateKeyToFrench(prefix);
      if (prefixTranslated) {
        return prefixTranslated + ' ' + fr;
      }
      return fr;
    }
    if (key.startsWith(suffix) && key.length > suffix.length) {
      const rest = key.slice(suffix.length);
      const suffixTranslated = frSuffixMap[suffix] || frWordMap[key] || key;
      const restTranslated = translateKeyToFrench(rest);
      return suffixTranslated + (restTranslated ? ' ' + restTranslated : '');
    }
  }
  
  // Split par camelCase
  const parts = key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .split(' ')
    .filter(Boolean);
  
  if (parts.length === 0) return key;
  
  // Traduire chaque partie
  const translated = parts.map(p => {
    const lower = p.toLowerCase();
    // Check mot composé
    for (const [word, fr] of Object.entries(frWordMap)) {
      if (lower === word) return fr;
    }
    // Sinon, traduction basique
    // camelCase words like "name" → "nom"
    return p.charAt(0).toUpperCase() + p.slice(1);
  });
  
  return translated.join(' ');
}

// ===== DICTIONNAIRE ANGLAIS =====
const enSuffixMap = {
  Help: 'Help',
  Hint: 'Hint',
  Label: 'Label',
  Placeholder: 'Placeholder',
  Title: 'Title',
  Desc: 'Description',
  Description: 'Description',
  Name: 'Name',
  Type: 'Type',
  Status: 'Status',
  Role: 'Role',
  Level: 'Level',
  Section: 'Section',
  Tab: 'Tab',
  Field: 'Field',
  Badge: 'Badge',
  Note: 'Note',
  Notes: 'Notes',
  Filter: 'Filter',
  Filters: 'Filters',
  Cta: 'Button',
  Link: 'Link',
  Id: 'ID',
  Url: 'URL',
  Format: 'Format',
  Color: 'Color',
  Theme: 'Theme',
  Style: 'Style',
  Image: 'Image',
  Photo: 'Photo',
  Media: 'Media',
  Video: 'Video',
  Icon: 'Icon',
  Action: 'Action',
  Button: 'Button',
  Email: 'Email',
  Phone: 'Phone',
  Address: 'Address',
  City: 'City',
  Amount: 'Amount',
  Price: 'Price',
  Total: 'Total',
  Date: 'Date',
  Time: 'Time',
  Duration: 'Duration',
  Abbreviation: 'Abbreviation',
  LevelName: 'Level Name',
  Contextual: 'Contextual',
  SortBy: 'Sort by',
  MultiCriteria: 'Multi-criteria',
  AllLevels: 'All Levels',
  AllRoles: 'All Roles',
  AllStatuses: 'All Statuses',
  AllSituations: 'All Situations',
  NoLevelConfigured: 'No Level Configured',
  LoadDefaults: 'Load Defaults',
  NewLevel: 'New Level',
  EditLevel: 'Edit Level',
  ActiveLevel: 'Active Level',
  FullLabel: 'Full Label',
  DescriptionContextual: 'Contextual Description',
  AbbreviationPlaceholder: 'e.g. G5',
  LevelNamePlaceholder: 'e.g. Galop 5',
  DescriptionPlaceholder: 'Describe this level...',
  GalopReference: 'Galop Reference',
  ManageGalopLevels: 'Manage Galop Levels',
  LevelsLoadedSuccess: 'Default levels loaded successfully',
  LevelSaved: 'Level saved successfully',
  PdfGeneration: 'PDF Generation',
  FeedingExample: 'e.g. 2L Pellets + Hay',
  FeedingHistory: 'Feeding History',
  UpdateFeeding: 'Update Feeding',
  NutritionalNotes: 'Nutritional Notes',
  NutritionalAdvice: 'Nutritional Advice',
  CurrentStable: 'Current Stable',
  LastModified: 'Last Modified',
  RecentNotes: 'Recent Notes',
  SessionsThisMonth: 'Sessions This Month',
  TotalTime: 'Total Time',
  NoRecentAssessment: 'No Recent Assessment',
  UnpaidDetected: 'Unpaid Detected',
  AdjustSearchHint: 'Try adjusting your search criteria.',
  ResetFilters: 'Reset Filters',
};

function translateKeyToEnglish(key) {
  for (const [suffix, en] of Object.entries(enSuffixMap)) {
    if (key === suffix || key.endsWith(suffix)) {
      const prefix = key.slice(0, -suffix.length);
      if (prefix === '') return en;
      const prefixTranslated = translateKeyToEnglish(prefix);
      if (prefixTranslated && !prefixTranslated.startsWith(prefix)) {
        return prefixTranslated + ' ' + en;
      }
      return en;
    }
  }
  
  const parts = key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .split(' ')
    .filter(Boolean);
  
  if (parts.length === 0) return key;
  return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

// ===== PROCESS =====
// 1. Extract all used keys from code
const allFiles = [];
function walk(dir) {
  const entries = fs.readdirSync(dir, {withFileTypes: true});
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') walk(full);
    else if (e.isFile() && (e.name.endsWith('.tsx') || e.name.endsWith('.ts')) && !e.name.endsWith('.test.ts') && !e.name.endsWith('.d.ts') && !e.name.endsWith('.test.tsx')) allFiles.push(full);
  }
}
walk('src');

const allUsed = {};
const tRegex = /t\s*\(\s*(['"`])([a-z]+)\.([a-zA-Z0-9_.]+)\1\s*(?:,\s*(['"`])([^'"`]*)\4)?\s*\)/g;

for (const file of allFiles) {
  try {
    const content = fs.readFileSync(file, 'utf8');
    let match;
    while ((match = tRegex.exec(content)) !== null) {
      const ns = match[2];
      const key = match[3];
      const fallback = match[5] ? match[5].trim() : '';
      const fullKey = ns + '.' + key;
      if (!allUsed[fullKey]) {
        allUsed[fullKey] = { fallback, ns, key, files: [] };
      }
    }
  } catch(e) {}
}

// 2. Load existing FR keys to know what already exists
function loadExistingKeys(lang) {
  const allKeys = {};
  const nss = ['admin','common','dashboard','horses','members','modals','planning','showcase','finances','stocks'];
  for (const ns of nss) {
    try {
      const fp = 'public/locales/' + lang + '/' + ns + '.json';
      if (!fs.existsSync(fp)) continue;
      const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
      const set = new Set();
      function flattenKeys(obj, prefix) {
        for (const [k, v] of Object.entries(obj)) {
          const fullKey = prefix ? prefix + '.' + k : k;
          if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
            flattenKeys(v, fullKey);
          } else {
            set.add(fullKey);
          }
        }
      }
      flattenKeys(data, '');
      allKeys[ns] = set;
    } catch(e) { allKeys[ns] = new Set(); }
  }
  return allKeys;
}

const existingFR = loadExistingKeys('fr');

// 3. Identify missing keys
const allMissing = {};
for (const ns of ['admin','common','dashboard','horses','members','modals','planning','showcase','finances','stocks']) {
  allMissing[ns] = [];
}
for (const [fullKey, info] of Object.entries(allUsed)) {
  const ns = info.ns;
  if (!existingFR[ns]?.has(fullKey)) {
    allMissing[ns].push(info);
  }
}

// 4. Generate and write files
function updateNestedObject(obj, keyPath, value) {
  const parts = keyPath.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
      current[parts[i]] = {};
    }
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
}

function readFile(lang, ns) {
  const fp = 'public/locales/' + lang + '/' + ns + '.json';
  try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch(e) { return {}; }
}

function writeFile(lang, ns, data) {
  const fp = 'public/locales/' + lang + '/' + ns + '.json';
  fs.writeFileSync(fp, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

const langs = ['fr', 'en', 'de', 'es', 'it', 'ar'];
console.log('=== RÉGÉNÉRATION DES TRADUCTIONS FR ===\n');

let total = 0;
for (const ns of ['admin','common','dashboard','horses','members','modals','planning','showcase','finances','stocks']) {
  const missing = allMissing[ns];
  if (missing.length === 0) { console.log(ns + ': Aucune ✅'); continue; }
  
  // Generate FR values
  const values = {};
  for (const item of missing) {
    const key = item.key;
    if (item.fallback) {
      values[item.fullKey] = item.fallback;
    } else {
      values[item.fullKey] = translateKeyToFrench(key);
    }
  }
  
  // Update all languages
  for (const lang of langs) {
    const data = readFile(lang, ns);
    let count = 0;
    for (const item of missing) {
      const keyPath = item.fullKey;
      // Check if already exists
      const parts = keyPath.split('.');
      let existing = data;
      let exists = true;
      for (const p of parts) {
        if (existing && typeof existing === 'object' && p in existing) {
          existing = existing[p];
        } else { exists = false; break; }
      }
      if (exists) continue;
      
      let val;
      if (lang === 'fr') {
        val = values[item.fullKey];
      } else if (lang === 'en') {
        val = translateKeyToEnglish(item.key);
      } else {
        // DE/ES/IT/AR use FR as placeholder
        val = values[item.fullKey];
      }
      updateNestedObject(data, keyPath, val);
      count++;
    }
    if (count > 0) {
      writeFile(lang, ns, data);
    }
    total += count;
  }
  console.log(ns + ': ' + missing.length + ' clés × 6 langues');
}

console.log('\n=== TOTAL: ' + total + ' clés ajoutées ===');
