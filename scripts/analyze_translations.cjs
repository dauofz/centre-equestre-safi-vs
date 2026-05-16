const fs = require('fs');
const content = fs.readFileSync('src/lib/i18n.ts', 'utf8');

// Simple key extraction - find all lines with pattern "key:" or key:
function extractKeysFromSection(text) {
  const keys = new Set();
  // Match lines like: keyName: "value" or "keyName": "value"
  const regex = /^\s*(?:["'])?([a-zA-Z0-9_-]+)(?:["'])?\s*:/gm;
  let match;
  while ((match = regex.exec(text)) !== null) {
    keys.add(match[1]);
  }
  return keys;
}

// Extract sections by finding language blocks
const langSections = {
  fr: null,
  en: null,
  ar: null,
  de: null,
  it: null,
  es: null
};

const lines = content.split('\n');
let currentLang = null;
let braceCount = 0;
let inTranslation = false;
let sectionStart = -1;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Detect language start
  if (/^\s*(fr|en|ar|de|it|es):\s*\{/.test(line)) {
    const lang = line.match(/(fr|en|ar|de|it|es)/)[1];
    currentLang = lang;
    braceCount = 0;
    inTranslation = false;
    sectionStart = i;
  }
  
  if (currentLang && !inTranslation && /translation:\s*\{/.test(line)) {
    inTranslation = true;
    braceCount = 1;
    sectionStart = i + 1;
    continue;
  }
  
  if (inTranslation) {
    // Count braces
    for (const char of line) {
      if (char === '{') braceCount++;
      if (char === '}') braceCount--;
    }
    
    if (braceCount <= 0) {
      // End of translation section
      const sectionText = lines.slice(sectionStart, i).join('\n');
      langSections[currentLang] = sectionText;
      inTranslation = false;
      currentLang = null;
    }
  }
}

// Also handle last section if file ends
if (inTranslation && currentLang) {
  const sectionText = lines.slice(sectionStart).join('\n');
  langSections[currentLang] = sectionText;
}

// Extract keys from each language
const langKeys = {};
Object.keys(langSections).forEach(lang => {
  if (langSections[lang]) {
    langKeys[lang] = extractKeysFromSection(langSections[lang]);
    console.log(`${lang}: ${langKeys[lang].size} keys`);
  } else {
    console.log(`${lang}: NO SECTION FOUND`);
    langKeys[lang] = new Set();
  }
});

// Find missing keys
console.log('\n========================================');
console.log('MISSING TRANSLATIONS REPORT');
console.log('========================================\n');

['en', 'ar', 'de', 'it', 'es'].forEach(targetLang => {
  const frenchKeys = langKeys['fr'] || new Set();
  const targetKeys = langKeys[targetLang] || new Set();
  
  const missing = [...frenchKeys].filter(k => !targetKeys.has(k));
  
  console.log(`\n--- ${targetLang.toUpperCase()} (${missing.length} missing keys) ---`);
  missing.forEach(key => {
    console.log(`  ${key}`);
  });
});
