#!/usr/bin/env node
/**
 * check_technical_slugs_native.js
 *
 * Règle Capitale — Audit sans ripgrep (utilise fs + regex natifs).
 * Vérifie qu'aucun slug technique (BDD, variable interne, clé Firestore)
 * ne fuit dans le rendu UI.
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');

// Patterns de violation
const CHECKS = [
  {
    id: 'SECTION_TYPE_FALLBACK',
    severity: 'CRITICAL',
    title: 'section.type utilisé comme fallback texte',
    pattern: /\|\|\s+section\.type(\s*[,})]|\s*$)/,
    include: /\.(tsx|ts)$/,
    exclude: [/SECTION_TYPE_LABELS/, /typeInfo/, /\.test\./, /\.spec\./],
  },
  {
    id: 'SECTION_TYPE_BRUT',
    severity: 'CRITICAL',
    title: 'section.type affiché directement sans lookup',
    pattern: /\{[^}]*section\.type[^}]*\}/,
    include: /\.tsx$/,
    exclude: [/SECTION_TYPE_LABELS/, /typeInfo/, /LAYOUT_HINTS/, /switch/, /case/,
              /type=\{section\.type/, // React prop, not visible text
              /t\(/, // inside t() call, properly translated
    ],
  },
  {
    id: 'SECTION_ID_VISIBLE',
    severity: 'CRITICAL',
    title: 'section.id affiché dans le DOM (hors attributs autorisés)',
    pattern: /section\.id\s*}/,
    include: /\.tsx$/,
    exclude: [/key=\{section\.id\}/, /id=\{section\.id\}/, /id=\{section\.anchorId/, // HTML id attr
              /data-testid/, // test attribute, not visible
              /console\./, // console.log/error, not UI
              /\.test\./, /\.spec\./, // test files
              /useSortable\(/, // DnD library call, not UI text
    ],
  },
  {
    id: 'SECTION_ID_TXT',
    severity: 'CRITICAL',
    title: 'section.id utilisé comme texte (hors attributs autorisés)',
    pattern: /\{[^}]*section\.id[^}]*\}/,
    include: /\.tsx$/,
    exclude: [/key=\{section\.id\}/, /id=\{section\.id\}/, /id=\{section\.anchorId/, // HTML attrs
              /typeInfo/, 
              /data-testid=/, // test attribute
              /console\./, // console.log/error
              /\.test\./, /\.spec\./, // test files
              /onClick=\{/, /onDelete=\(/, // event handlers, not visible text
              /useSortable\(/, // DnD library
    ],
  },
  {
    id: 'REPLACE_SLUG',
    severity: 'WARNING',
    title: 'Transformation slug par replace(/_/g)',
    pattern: /replace\(\/_\/g/,
    include: /\.(ts|tsx)$/,
    exclude: [/\.test\./, /\.spec\./],
  },
  {
    id: 'CURRENT_WIDTH_FALLBACK',
    severity: 'WARNING',
    title: 'currentWidth fallback texte',
    pattern: /\|\|\s+currentWidth\b/,
    include: /\.tsx$/,
    exclude: [],
  },
  {
    id: 'WIDTH_KEY_FALLBACK',
    severity: 'WARNING',
    title: 'p.key utilisé comme fallback texte de badge',
    pattern: /\|\|\s+p\.key\b/,
    include: /\.tsx$/,
    exclude: [],
  },
  {
    id: 'CONTAINER_WIDTH_FALLBACK',
    severity: 'WARNING',
    title: 'containerWidth utilisé comme texte visible',
    pattern: /containerWidth\s*\|\|\s*['"][a-z]+['"]/,
    include: /\.tsx$/,
    exclude: [],
  },
  {
    id: 'STOCKS_UNITS_BRUT',
    severity: 'CRITICAL',
    title: 'STOCKS.UNITS ou clé technique dans l\'UI (hors t())',
    pattern: /STOCKS\.UNITS|stocks\.stockFields/,
    include: /\.(tsx|ts)$/,
    exclude: [/\.test\./, /\.spec\./, /\.d\.ts$/,
              /t\(/, // inside t() call, properly translated
    ],
  },
  {
    id: 'STOCKS_UNITS_I18N_MISSING',
    severity: 'WARNING',
    title: 'STOCKS.UNITS utilisé sans t()',
    pattern: /['"]STOCKS\.UNITS['"]/,
    include: /\.(tsx|ts)$/,
    exclude: [],
  },
  {
    id: 'SORT_NAME_BRUT',
    severity: 'WARNING',
    title: 'sort_name utilisé sans t() dans le rendu',
    pattern: /sort_name/,
    include: /\.(tsx|ts)$/,
    exclude: [/'sort_name'/, /"sort_name"/, /sort_name:\s*/,
              /t\(/, // inside t() call, properly translated
    ],
  },
];

function getAllFiles(dir, predicate) {
  const results = [];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fp = path.join(dir, entry.name);
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
      if (entry.isDirectory()) {
        results.push(...getAllFiles(fp, predicate));
      } else if (predicate(entry.name)) {
        results.push(fp);
      }
    }
  } catch (e) {
    // skip
  }
  return results;
}

function audit() {
  console.log('');
  console.log('══════════════════════════════════════════════════════════');
  console.log('  Règle Capitale — Audit natif des slugs techniques');
  console.log('══════════════════════════════════════════════════════════');
  console.log('');

  let totalViolations = 0;
  let criticalCount = 0;
  let warningCount = 0;
  const allFindings = [];

  for (const check of CHECKS) {
    process.stdout.write(`  🔍 ${check.title}... `);

    const files = getAllFiles(SRC_DIR, (name) => check.include.test(name));
    const violations = [];

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      const lines = content.split('\n');

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (check.pattern.test(line)) {
          // Apply exclusions
          const shouldExclude = check.exclude.some((re) => re.test(line));
          if (!shouldExclude) {
            // Global false positive checks (matching filterResults in main script)
            if (/t\(/.test(line)) continue;        // inside t() call, properly translated
            if (/data-testid/.test(line)) continue; // test attribute, not visible
            if (/console\./.test(line)) continue;   // console.log/error, not UI
            if (/SECTION_TYPE_LABELS/.test(line)) continue;
            if (/typeInfo\?/.test(line)) continue;
            if (/LAYOUT_HINTS/.test(line)) continue;
            
            const relPath = path.relative(PROJECT_ROOT, file);
            violations.push(`    📄 ${relPath}:${i + 1}\n       ${line.trim()}\n`);
          }
        }
      }
    }

    if (violations.length === 0) {
      console.log('✅');
    } else {
      console.log(`❌ ${violations.length} violation(s)`);
      totalViolations += violations.length;
      if (check.severity === 'CRITICAL') criticalCount += violations.length;
      else warningCount += violations.length;
      allFindings.push({ check, violations });
    }
  }

  console.log('');
  console.log('══════════════════════════════════════════════════════════');
  console.log('');

  if (allFindings.length === 0) {
    console.log('  ✅ Aucune violation détectée. Bravo !');
    console.log('');
    process.exit(0);
  }

  console.log('  📋 RAPPORT DÉTAILLÉ DES VIOLATIONS');
  console.log('');

  for (const { check, violations } of allFindings) {
    const badge = check.severity === 'CRITICAL' ? '🔴 CRITICAL' : '🟡 WARNING';
    console.log(`  ─── ${badge} — ${check.title} ───`);
    console.log('');
    for (const v of violations) {
      console.log(v);
    }
  }

  console.log('  ─── RÉSUMÉ ───');
  console.log(`    🔴 Violations critiques : ${criticalCount}`);
  console.log(`    🟡 Avertissements       : ${warningCount}`);
  console.log(`    📊 Total                : ${totalViolations}`);
  console.log('');

  const exitCode = criticalCount > 0 ? 1 : 0;
  if (exitCode === 1) {
    console.log('  ❌ ÉCHEC — Des violations critiques doivent être corrigées.');
  } else {
    console.log('  ⚠️  Succès avec avertissements — vérifiez les warnings.');
  }
  console.log('');
  process.exit(exitCode);
}

audit();
