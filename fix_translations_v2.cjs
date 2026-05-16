const fs = require('fs');
const path = require('path');

const files = [
  'admin.ts',
  'horses.ts',
  'members.ts',
  'showcase.ts',
  'stocks.ts'
];

const dir = path.join(process.cwd(), 'src', 'lib', 'translations');

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  const fixLangBlock = (block) => {
    const lines = block.split('\n');
    const keyMap = new Map(); // key -> line content
    const resultLines = [];
    
    // We want to keep the LAST occurrence.
    // So we iterate backwards? No, let's just keep track of keys.
    
    let currentDepth = 0;
    const finalLines = [];
    
    // To properly keep the last occurrence, we can record all keys and their last line index.
    const lastKeyOccurrence = new Map();
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      if (trimmed.endsWith('{')) currentDepth++;
      if (trimmed.startsWith('}') || trimmed.startsWith('},')) {
        currentDepth--;
        continue;
      }

      if (currentDepth === 0) {
        const match = trimmed.match(/^([a-zA-Z0-9_-]+|"[^"]+"):\s*/);
        if (match) {
          const key = match[1].replace(/"/g, '');
          lastKeyOccurrence.set(key, i);
        }
      }
    }

    currentDepth = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      if (trimmed.endsWith('{')) currentDepth++;
      
      const match = trimmed.match(/^([a-zA-Z0-9_-]+|"[^"]+"):\s*/);
      if (match && currentDepth === 1) {
        const key = match[1].replace(/"/g, '');
        if (lastKeyOccurrence.get(key) !== i) {
          // Not the last occurrence, skip this line (and potentially its multi-line value)
          // For simplicity, these files seem to have one-line values for the duplicates.
          // Let's check if it's a multi-line value.
          if (trimmed.endsWith('{')) {
             // Skip until matching }
             let skipDepth = 1;
             while (skipDepth > 0 && i < lines.length - 1) {
                 i++;
                 const nextTrimmed = lines[i].trim();
                 if (nextTrimmed.endsWith('{')) skipDepth++;
                 if (nextTrimmed.startsWith('}') || nextTrimmed.startsWith('},')) skipDepth--;
             }
          }
          continue; 
        }
      }
      
      if (trimmed.startsWith('}') || trimmed.startsWith('},')) currentDepth--;
      finalLines.push(line);
    }
    
    return finalLines.join('\n');
  };

  // Improved split logic
  const frStart = content.indexOf('fr: {');
  const enStart = content.indexOf('en: {');
  
  if (frStart !== -1 && enStart !== -1) {
    const header = content.substring(0, frStart + 5);
    // Find the end of fr block. It's before 'en: {'
    const frEnd = content.lastIndexOf('}', enStart);
    const frBlock = content.substring(frStart + 5, frEnd);
    
    const middle = content.substring(frEnd, enStart + 5);
    
    const enEnd = content.lastIndexOf('}');
    const enBlock = content.substring(enStart + 5, enEnd - 1); // -1 to keep the last brace for the object itself
    
    const footer = content.substring(enEnd - 1);
    
    const fixedFr = fixLangBlock(frBlock);
    const fixedEn = fixLangBlock(enBlock);
    
    const newContent = header + fixedFr + middle + fixedEn + footer;
    fs.writeFileSync(filePath, newContent);
    console.log(`Fixed ${file}`);
  } else {
    console.log(`Could not find lang blocks in ${file}`);
  }
});
