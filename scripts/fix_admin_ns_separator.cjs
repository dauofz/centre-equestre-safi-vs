const fs = require('fs');
const path = require('path');

console.log('=== FIX: Replace t(\'admin.xxx\') → t(\'admin:xxx\') ===\n');

// Collect all source files
const files = [];
function walk(dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules' && e.name !== 'dist') walk(full);
      else if (e.isFile() && (e.name.endsWith('.ts') || e.name.endsWith('.tsx')) && !e.name.endsWith('.d.ts')) files.push(full);
    }
  } catch(e) {}
}
walk('./src');

let totalFixed = 0;
let totalFiles = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  // Replace t('admin.xxx') → t('admin:xxx')
  // Pattern: t('admin. or t("admin. or t(`admin.
  content = content.replace(/\bt\(['"`]admin\./g, (match) => {
    return match.replace("admin.", "admin:");
  });
  
  if (content !== original) {
    const diff = (content.match(/t\(['"`]admin:/g) || []).length - (original.match(/t\(['"`]admin\./g) || []).length;
    // Actually let me count replaced instances differently
    const replaced = (original.match(/\bt\(['"`]admin\./g) || []).length;
    totalFixed += replaced;
    totalFiles++;
    fs.writeFileSync(file, content, 'utf8');
    console.log(`  ${path.relative('.', file).replace(/\\/g, '/')}: ${replaced} fix(es)`);
  }
}

console.log(`\n✅ Total: ${totalFixed} fixes across ${totalFiles} files`);
