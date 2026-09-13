const fs = require('fs');
const path = require('path');

const namespaces = ['admin','common','dashboard','finances','horses','members','modals','planning','showcase','stocks'];

// Walk src directory for all tsx/ts files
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

// Collect all used keys: keys stored as the FULL path (e.g., "admin.adminPanel")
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
      if (namespaces.includes(ns)) {
        // fullKey = "ns.keyPart1.keyPart2" matches the flattened JSON structure
        const fullKey = ns + '.' + key;
        if (!allUsed[fullKey]) {
          allUsed[fullKey] = { fallback, ns, key, files: [] };
        }
        if (!allUsed[fullKey].files.includes(path.relative('.', file))) {
          allUsed[fullKey].files.push(path.relative('.', file));
        }
      }
    }
  } catch(e) {}
}

// Load existing keys from FR files (flattened from root)
const existingFR = {};
for (const ns of namespaces) {
  try {
    const filePath = 'public/locales/fr/' + ns + '.json';
    if (!fs.existsSync(filePath)) {
      existingFR[ns] = new Set();
      continue;
    }
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const keys = new Set();
    function flattenKeys(obj, prefix) {
      for (const [k, v] of Object.entries(obj)) {
        const fullKey = prefix ? prefix + '.' + k : k;
        if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
          flattenKeys(v, fullKey);
        } else {
          keys.add(fullKey);
        }
      }
    }
    flattenKeys(data, '');
    existingFR[ns] = keys;
  } catch(e) {
    existingFR[ns] = new Set();
  }
}

// Identify missing keys per namespace
const missingByNs = {};
for (const ns of namespaces) {
  missingByNs[ns] = [];
}
for (const [fullKey, info] of Object.entries(allUsed)) {
  const ns = info.ns;
  if (!existingFR[ns].has(fullKey)) {
    missingByNs[ns].push({ fullKey, ...info });
  }
}

// ===== Generate FR values =====
function deriveFR(ns, key, fallback) {
  if (fallback) return fallback;
  const last = key.split('.').pop();
  return last
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .trim()
    .replace(/^./, c => c.toUpperCase());
}

// ===== English translations for key terms =====
const enMap = {
  'admin.abbreviation': 'Abbreviation',
  'admin.abbreviationPlaceholder': 'e.g. G5',
  'admin.activeLevel': 'Active level',
  'admin.adjustSearchHint': 'Try adjusting your search criteria.',
  'admin.allLevels': 'All levels',
  'admin.allRoles': 'All roles',
  'admin.allSituations': 'All situations',
  'admin.allStatuses': 'All statuses',
  'admin.archived': 'Archived',
  'admin.assessSkills': 'Assess skills',
  'admin.attentionPoints': 'Attention points',
  'admin.attentive': 'Attentive',
  'admin.behavior': 'Behavior',
  'admin.calm': 'Calm',
  'admin.cancel': 'Cancel',
  'admin.config': 'System Configuration',
  'admin.confirm': 'Confirm',
  'admin.confirmPaymentMessage': 'Confirm payment of {{amount}} MAD from {{member}}?',
  'admin.currentStable': 'Current stable',
  'admin.dashboard': 'Dashboard',
  'admin.descriptionContextual': 'Contextual description',
  'admin.descriptionPlaceholder': 'Describe this level...',
  'admin.disabled': 'Disabled',
  'admin.downloadPDF': 'Download PDF',
  'admin.dressage': 'Dressage',
  'admin.editLevel': 'Edit level',
  'admin.enabled': 'Enabled',
  'admin.feedingExample': 'e.g. 2L Pellets + Hay',
  'admin.feedingHistory': 'Feeding history',
  'admin.fullLabel': 'Full label',
  'admin.galopLevel': 'Galop level',
  'admin.galopReference': 'Galop reference',
  'admin.galopX': 'Galop {{level}}',
  'admin.generalTemperament': 'General temperament',
  'admin.instructor': 'Instructor',
  'admin.lastModified': 'Last modified {{date}}',
  'admin.levelNamePlaceholder': 'e.g. Galop 5',
  'admin.levelsLoadedSuccess': 'Default levels loaded successfully.',
  'admin.loadDefaultLevels': 'Load default levels',
  'admin.loadDefaultLevelsConfirm': 'This will replace all existing levels. Continue?',
  'admin.loadDefaults': 'Load defaults',
  'admin.loadingError': 'Error loading data.',
  'admin.longe': 'Lunge work',
  'admin.manageGalopLevels': 'Manage galop levels',
  'admin.manager': 'Manager',
  'admin.markAsPaid': 'Mark as paid',
  'admin.members': 'Member Directory',
  'admin.multiCriteriaFilters': 'Multi-criteria filters',
  'admin.newLevel': 'New level',
  'admin.newNote': 'New note',
  'admin.next': 'Next',
  'admin.noDescription': 'No description',
  'admin.noLevelConfigured': 'No level configured',
  'admin.noNoteEntered': 'No note entered',
  'admin.noPhoneFound': 'No phone number found',
  'admin.noRecentAssessment': 'No recent assessment',
  'admin.noSessionNotes': 'No session notes',
  'admin.nutritionalAdvice': 'Nutritional advice',
  'admin.nutritionalNotes': 'Nutritional notes',
  'admin.obstacle': 'Jumping',
  'admin.pdfGenerationError': 'Error generating PDF.',
  'admin.pending': 'Pending',
  'admin.previous': 'Previous',
  'admin.recordSession': 'Record session',
  'admin.reminder': 'Send reminder',
  'admin.resetFilters': 'Reset filters',
  'admin.rider': 'Rider',
  'admin.role': 'Role',
  'admin.save': 'Save',
  'admin.savingError': 'Error saving level.',
  'admin.secretary': 'Secretary',
  'admin.sessionsThisMonth': 'Sessions this month',
  'admin.situation': 'Situation',
  'admin.sociable': 'Sociable',
  'admin.sortBy': 'Sort by',
  'admin.stable': 'Stable',
  'admin.administrator': 'Administrator',
  'admin.totalTime': 'Total time',
  'admin.unpaidDetected': 'Unpaid detected',
  'admin.updateFeeding': 'Update feeding',
  'admin.validatePayment': 'Validate payment',
  'admin.levelSaved': 'Level saved successfully.',
  'admin.galops': 'Galops Reference',
  'admin.analytics': 'Analytics Center',
  'admin.horses': 'Horse Management',
  'admin.finances': 'Finances & Revenue',
  'admin.planning': 'Planning & Sessions',
  'admin.stocks': 'Stocks & Equipment',
  'admin.showcase': 'Showcase Settings',
  'admin.news': 'News & Updates',
  'admin.archives': 'Archives',
  'admin.users': 'Access Administration',
  'admin.roles': 'Role Management',
  'admin.levelSaved': 'Level saved successfully.',
};

// ===== Update all namespace files =====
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

console.log('=== GENERATING MISSING KEYS ===\n');

let totalAdded = 0;
for (const ns of namespaces) {
  const missing = missingByNs[ns].sort((a, b) => a.fullKey.localeCompare(b.fullKey));
  if (missing.length === 0) { console.log(ns + ': Aucune ✅'); continue; }

  console.log('\n--- ' + ns + ': ' + missing.length + ' clés ---');
  
  // Generate FR values
  const values = {};
  for (const item of missing) {
    values[item.fullKey] = deriveFR(ns, item.key, item.fallback);
  }

  // Update all 6 languages
  const langs = ['fr', 'en', 'de', 'es', 'it', 'ar'];
  for (const lang of langs) {
    const data = readFile(lang, ns);
    let count = 0;
    for (const item of missing) {
      // Use the FULL key path within the file
      // e.g., for "admin.abbreviation", path is "admin.abbreviation"
      const frVal = values[item.fullKey];
      let val;
      if (lang === 'fr') {
        val = frVal;
      } else if (lang === 'en' && enMap[item.fullKey]) {
        val = enMap[item.fullKey];
      } else {
        // Check if already exists
        const parts = item.fullKey.split('.');
        let existing = data;
        let exists = true;
        for (const p of parts) {
          if (existing && typeof existing === 'object' && p in existing) {
            existing = existing[p];
          } else {
            exists = false;
            break;
          }
        }
        if (exists) continue; // Don't overwrite
        val = frVal; // Use FR as fallback for other languages
      }
      updateNestedObject(data, item.fullKey, val);
      count++;
    }
    if (count > 0) {
      writeFile(lang, ns, data);
      console.log('  ' + lang + ': +' + count);
    }
    totalAdded += count;
  }
  
  // Show sample
  const sample = missing.slice(0, 3);
  for (const item of sample) {
    console.log('  ➕ ' + item.fullKey + ' = "' + values[item.fullKey] + '"' + (item.fallback ? ' (fallback)' : ''));
  }
}

console.log('\n=== TOTAL: ' + totalAdded + ' clés ajoutées en 6 langues ===');
