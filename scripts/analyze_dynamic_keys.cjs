const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src');

// Find possible values for dynamic translation keys
// e.g. `status_${horse.status.toLowerCase()}`
// We need to find the enum/type definitions for horse status, member status, etc.

const allFiles = [];
function walk(d) {
  const entries = fs.readdirSync(d, { withFileTypes: true });
  for (const entry of entries) {
    const p = path.join(d, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
      walk(p);
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      allFiles.push(p);
    }
  }
}
walk(srcDir);

// Search for dynamic t() calls with template literals
const dynamicPatterns = {};
for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  
  // Find patterns like t(`status_${something}`)
  const regex = /t\(`\$\{?\w+(?:\.\w+)?\}?([^`]*)`\)/g;
  // Also find t('status_' + someVar) patterns
  const regex2 = /t\(['"]([\w.]+)['"]\s*\+\s*(\w+(?:\[\w+\])?(?:\.\w+)*)\)/g;
  
  let match;
  while ((match = regex.exec(content)) !== null) {
    const full = match[0];
    const relFile = path.relative(srcDir, file);
    if (!dynamicPatterns[full]) dynamicPatterns[full] = [];
    dynamicPatterns[full].push(relFile);
  }
  
  while ((match = regex2.exec(content)) !== null) {
    const prefix = match[1];
    const varRef = match[2];
    const full = `t('${prefix}' + ${varRef})`;
    const relFile = path.relative(srcDir, file);
    if (!dynamicPatterns[full]) dynamicPatterns[full] = [];
    dynamicPatterns[full].push(relFile);
  }
}

console.log('═══ DYNAMIC KEY PATTERNS ═══');
for (const [pattern, files] of Object.entries(dynamicPatterns)) {
  console.log(`\n${pattern}`);
  console.log(`  Files: ${files.slice(0, 3).join(', ')}${files.length > 3 ? ` +${files.length - 3} more` : ''}`);
}

// Search for possible enum values related to the dynamic patterns
// Find status types, categories, etc.
console.log('\n\n═══ POSSIBLE ENUM VALUES ═══');

// Look for export const for statuses, types, categories
for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  
  // Find arrays/objects of possible values
  const statusMatch = content.match(/export\s+(?:const|enum)\s+(?:HorseStatus|MemberStatus|TransactionType|TransactionStatus|StockCategory|LessonType|Status|Type|Category)\s*[:=]\s*([^;]+)/);
  if (statusMatch) {
    const relFile = path.relative(srcDir, file);
    console.log(`\n--- ${relFile} ---`);
    console.log(`  ${statusMatch[0].substring(0, 200)}`);
  }
}

// Also check for "as const" patterns with arrays
console.log('\n\n═══ ENUM/STATUS TYPES IN TYPE DEFINITIONS ═══');
const typeDir = path.join(srcDir, 'types');
if (fs.existsSync(typeDir)) {
  const typeFiles = fs.readdirSync(typeDir).filter(f => f.endsWith('.ts'));
  for (const f of typeFiles) {
    const content = fs.readFileSync(path.join(typeDir, f), 'utf-8');
    // Look for type/enum definitions
    const typeRegex = /(?:type|interface|enum|const)\s+(?:Horse|Member|Transaction|Stock|Lesson|Status|Type|Category)\w*\s*[={:]/gi;
    const matches = content.match(typeRegex);
    if (matches) {
      console.log(`\n${f}:`);
      matches.forEach(m => console.log(`  ${m}`));
    }
  }
}

// Specifically search for transaction types and status values
console.log('\n\n═══ SPECIFIC VALUE SEARCH ═══');
const valuePatterns = [
  /['"]facture['"]|['"]invoice['"]|['"]quote['"]|['"]payment['"]|['"]credit_note['"]|['"]expense['"]/gi,
  /['"]pending['"]|['"]paid['"]|['"]cancelled['"]|['"]completed['"]|['"]active['"]|['"]inactive['"]|['"]retired['"]/gi,
  /selles?|marechal|veterinaire|alimentation|transport|location|divers/gi,
  /cours_particuliers|cours_collectifs|stage|evenement|ponctuel|club/gi,
  /SELLE|MARS|VETERINAIRE|ALIMENTATION|TRANSPORT|LOCATION|DIVERS/gi,
];
