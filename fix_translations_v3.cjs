const fs = require('fs');
const path = require('path');

const files = ['admin.ts', 'horses.ts', 'members.ts', 'showcase.ts', 'stocks.ts'];
const dir = path.join(process.cwd(), 'src', 'lib', 'translations');

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  const processBlock = (block) => {
    const lines = block.split('\n');
    const result = [];
    const keyLastIndex = new Map();
    const keyToNestedRange = new Map(); // key -> [start, end]

    let depth = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//')) continue;

      if (depth === 0) {
        const match = trimmed.match(/^([a-zA-Z0-9_-]+|"[^"]+"):\s*/);
        if (match) {
          const key = match[1].replace(/"/g, '');
          keyLastIndex.set(key, i);
          
          if (trimmed.endsWith('{')) {
            const start = i;
            let d = 1;
            while (d > 0 && i < lines.length - 1) {
              i++;
              if (lines[i].trim().endsWith('{')) d++;
              if (lines[i].trim().startsWith('}') || lines[i].trim().startsWith('},')) d--;
            }
            keyToNestedRange.set(key, [start, i]);
            keyLastIndex.set(key, start); // Mark the start as the reference index
          }
        }
      }
      if (trimmed.endsWith('{')) depth++;
      if (trimmed.startsWith('}') || trimmed.startsWith('},')) depth--;
    }

    // Now reconstruct
    const finalLines = [];
    const seenKeys = new Set();
    depth = 0;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();
        
        if (depth === 0 && trimmed && !trimmed.startsWith('//')) {
            const match = trimmed.match(/^([a-zA-Z0-9_-]+|"[^"]+"):\s*/);
            if (match) {
                const key = match[1].replace(/"/g, '');
                // If this is NOT the last occurrence of the key, skip it
                // We find the last occurrence by checking the map
                
                // Find what's the actual last index for this key
                let lastIdx = -1;
                // Search again to be sure
                let tempDepth = 0;
                for (let j = lines.length - 1; j >= 0; j--) {
                    const t = lines[j].trim();
                    if (t.startsWith('}') || t.startsWith('},')) tempDepth++;
                    if (t.endsWith('{')) tempDepth--;
                    if (tempDepth === 0) {
                        const m = t.match(/^([a-zA-Z0-9_-]+|"[^"]+"):\s*/);
                        if (m && m[1].replace(/"/g, '') === key) {
                            lastIdx = j;
                            break;
                        }
                    }
                }

                if (i !== lastIdx) {
                    // Skip this occurrence
                    if (trimmed.endsWith('{')) {
                        let d = 1;
                        while (d > 0 && i < lines.length - 1) {
                            i++;
                            if (lines[i].trim().endsWith('{')) d++;
                            if (lines[i].trim().startsWith('}') || lines[i].trim().startsWith('},')) d--;
                        }
                    }
                    continue;
                }
            }
        }

        if (trimmed.endsWith('{')) depth++;
        if (trimmed.startsWith('}') || trimmed.startsWith('},')) depth--;
        finalLines.push(line);
    }
    return finalLines.join('\n');
  };

  const frMatch = content.match(/(fr:\s*{)([\s\S]*?)(\n\s*},\s*en:)/);
  const enMatch = content.match(/(en:\s*{)([\s\S]*?)(\n\s*},?\s*};)/);

  if (frMatch && enMatch) {
    const frBlock = processBlock(frMatch[2]);
    const enBlock = processBlock(enMatch[2]);
    
    let newContent = content.replace(frMatch[2], frBlock);
    // After replacing fr, enMatch might have shifted. Re-match.
    const enMatch2 = newContent.match(/(en:\s*{)([\s\S]*?)(\n\s*},?\s*};)/);
    if (enMatch2) {
        newContent = newContent.replace(enMatch2[2], enBlock);
    }
    
    fs.writeFileSync(filePath, newContent);
    console.log(`Fixed ${file}`);
  }
});
