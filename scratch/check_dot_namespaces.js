const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('dist')) {
        results = results.concat(walk(file));
      }
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      if (!file.endsWith('.test.tsx') && !file.endsWith('.test.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('src');
const dotNamespaceCalls = [];

const namespaces = ['planning', 'horses', 'members', 'stocks', 'finances', 'admin', 'showcase'];

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const regex = /t\(['"]([^'"]+)['"]/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const key = match[1];
    for (const ns of namespaces) {
      if (key.startsWith(ns + '.')) {
        dotNamespaceCalls.push({ file, key });
      }
    }
  }
});

console.log('Total dot-namespace calls found:', dotNamespaceCalls.length);
dotNamespaceCalls.forEach(c => console.log(`${c.file}: ${c.key}`));
