const fs = require('fs');
const path = require('path');

const filesToCheck = [
  'src/App.tsx',
  'src/components/AdminPanel.tsx',
  'src/components/ManagementModals.tsx',
  'src/components/sections/DynamicSectionRenderer.tsx',
  'src/components/ui/DnDKit.tsx',
  'src/components/ui/TooltipLazy.tsx',
  'src/components/ui/MotionLazy.tsx',
  'src/components/ui/Motion.tsx',
  'src/components/admin/DashboardModule.tsx'
];

function checkLazyImports(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const baseDir = path.dirname(filePath);
  
  // Regex to match lazy(() => import('PATH').then(m => ({ default: m.EXPORT })))
  // or lazy(() => import('PATH'))
  const regex = /lazy\(\s*\(\)\s*=>\s*import\(['"]([^'"]+)['"]\)(?:\.then\(\s*(\w+)\s*=>\s*\(\{\s*default:\s*\2\.(\w+)\s*\}\)\))?/g;
  
  let match;
  console.log(`\nChecking: ${filePath}`);
  while ((match = regex.exec(content)) !== null) {
    const importPath = match[1];
    const exportName = match[3] || 'default';
    
    // Resolve file path
    let resolvedFile = null;
    const candidateBase = path.resolve(baseDir, importPath);
    const extensions = ['.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts'];
    
    for (const ext of extensions) {
      if (fs.existsSync(candidateBase + ext)) {
        resolvedFile = candidateBase + ext;
        break;
      }
    }
    
    if (!resolvedFile) {
      // Check if it's node_modules
      try {
        require.resolve(importPath);
        console.log(`  [OK - external] ${importPath}`);
        continue;
      } catch (e) {
        console.log(`  [ERROR - NOT FOUND] ${importPath}`);
        continue;
      }
    }
    
    // Check exports of resolvedFile
    const fileContent = fs.readFileSync(resolvedFile, 'utf8');
    let hasExport = false;
    
    if (exportName === 'default') {
      hasExport = /export\s+default\b/.test(fileContent);
    } else {
      const namedRegex = new RegExp(`export\\s+(const|function|class|let|var|type|interface)\\s+${exportName}\\b|export\\s*\\{[^}]*\\b${exportName}\\b[^}]*\\}`);
      hasExport = namedRegex.test(fileContent);
    }
    
    if (hasExport) {
      console.log(`  [OK] import('${importPath}') -> m.${exportName}`);
    } else {
      console.log(`  [FAILED!!!] import('${importPath}') -> m.${exportName} DOES NOT EXIST in ${path.relative('.', resolvedFile)}`);
    }
  }
}

for (const file of filesToCheck) {
  if (fs.existsSync(file)) {
    checkLazyImports(file);
  }
}
