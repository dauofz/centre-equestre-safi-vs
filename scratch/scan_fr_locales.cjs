const fs = require('fs');
const path = require('path');

const frDir = 'd:/centre-equestre-safi-vs - Copie (2)/public/locales/fr';
const files = fs.readdirSync(frDir).filter(f => f.endsWith('.json'));

const englishPatterns = [
  /\b(add|edit|delete|view|save|cancel|search|select|choose|filter|manage|loading|submit|overview|details|settings|profile|status|actions|active|inactive|pending|completed|draft|published|total|today|yesterday|tomorrow|next|previous|first|last|password|email|phone|address|city|country|name|first name|last name|birth|gender|male|female|gelding|mare|stallion|healthy|sick|injured|resting|retired|owner|rider|horse|lesson|member|stock|finance|admin|dashboard|schedule|calendar|inventory|equipment|feed|care|tack|report|export|import|login|logout|register|welcome|error|warning|info|success)\b/i,
  /\b(the|is|are|was|were|have|has|had|with|for|from|into|during|including|until|against|among|throughout|despite|towards|upon|concerning|to|in|for|of|by|at|on|with|from|up|down|in|out|off|over|under|again|further|then|once|here|there|when|where|why|how|all|any|both|each|few|more|most|other|some|such|no|nor|not|only|own|same|so|than|too|very|can|will|just|don't|should|now)\b/i
];

// French common words to ignore false positives
const frenchExceptions = new Set([
  'a', 'de', 'la', 'le', 'les', 'des', 'un', 'une', 'en', 'dans', 'sur', 'pour', 'par', 'avec', 'sans', 'sous', 'et', 'ou', 'mais', 'donc', 'or', 'ni', 'car', 'ce', 'cet', 'cette', 'ces', 'mon', 'ton', 'son', 'notre', 'votre', 'leur', 'mes', 'tes', 'ses', 'nos', 'vos', 'leurs', 'je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'me', 'te', 'se', 'lui', 'leur', 'y', 'en', 'moi', 'toi', 'soi', 'qui', 'que', 'quoi', 'dont', 'où', 'mad', 'ces', 'galop', 'galops', 'safi', 'faris', 'kg', 'km', 'pdf', 'ice', 'rib', 'iban', 'bic', 'siren', 'siret', 'url', 'sms', 'id', 'n°', 'no'
]);

function checkObject(obj, filePath, keyPath = '') {
  const issues = [];
  for (const [k, v] of Object.entries(obj)) {
    const currentPath = keyPath ? `${keyPath}.${k}` : k;
    if (typeof v === 'string') {
      // Check if value looks english
      const trimmed = v.trim();
      // Check for raw keys like "MODALS.XXX" or "planning.modals"
      if (/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_.-]+$/.test(trimmed) || /^[A-Z0-9_]+(\.[A-Z0-9_]+)+$/.test(trimmed)) {
        issues.push({ path: currentPath, value: v, type: 'RAW_KEY' });
        continue;
      }
      // Check for English words in value
      const words = trimmed.toLowerCase().split(/[^a-zà-ÿ]+/);
      let englishWordCount = 0;
      let matchedWords = [];
      for (const w of words) {
        if (!w || w.length < 3) continue;
        if (frenchExceptions.has(w)) continue;
        for (const pattern of englishPatterns) {
          if (pattern.test(w)) {
            // make sure it's not a common french word that looks like english
            const falsePositives = ['date', 'client', 'contact', 'actions', 'total', 'service', 'minute', 'minutes', 'signature', 'situation', 'information', 'instructions', 'conditions', 'tarif', 'tarifs', 'carrière', 'carriere', 'barre', 'cours', 'points', 'point', 'urgent', 'standard', 'professionnel', 'professionnelle', 'permanent', 'permanente', 'active', 'pension', 'pensions', 'participation', 'formation', 'stage', 'stages', 'validation', 'transaction', 'transactions', 'statut', 'nature', 'unique', 'notes', 'note', 'options', 'option', 'consultation', 'direct', 'directe', 'message', 'messages', 'mode', 'type', 'types', 'fiche', 'code', 'place', 'places', 'pass', 'box', 'paddock', 'club', 'planning', 'stock', 'stocks', 'admin', 'cheval', 'chevaux', 'cavalier', 'cavaliers', 'moniteur', 'moniteurs', 'adherent', 'adhérent', 'adherents', 'adhérents'];
            if (!falsePositives.includes(w)) {
              englishWordCount++;
              matchedWords.push(w);
            }
          }
        }
      }
      if (englishWordCount >= 2 || (englishWordCount === 1 && words.length <= 3)) {
        issues.push({ path: currentPath, value: v, matchedWords, type: 'SUSPECT_ENGLISH' });
      }
    } else if (typeof v === 'object' && v !== null) {
      issues.push(...checkObject(v, filePath, currentPath));
    }
  }
  return issues;
}

console.log('=== SCANNING ALL FR LOCALES FOR ENGLISH VALUES & RAW KEYS ===');
for (const file of files) {
  const fullPath = path.join(frDir, file);
  const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const issues = checkObject(data, fullPath);
  if (issues.length > 0) {
    console.log(`\nFile: ${file} (${issues.length} potential issues)`);
    issues.forEach(iss => {
      console.log(`  [${iss.type}] ${iss.path}: "${iss.value}" (matched: ${iss.matchedWords ? iss.matchedWords.join(', ') : ''})`);
    });
  }
}
