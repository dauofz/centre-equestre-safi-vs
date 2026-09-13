#!/usr/bin/env node
/**
 * check_technical_slugs.cjs
 *
 * Règle Capitale — Détecte les slugs techniques (BDD, IDs Firestore, noms de
 * variables, clés techniques) qui fuiteraient dans le rendu UI des composants.
 *
 * Usage :
 *   node scripts/check_technical_slugs.cjs
 *   npx tsx scripts/check_technical_slugs.cjs
 *
 * Exécuté automatiquement dans la CI (`.github/workflows/deploy.yml`).
 * Exit code 0 = tout propre, exit code 1 = violations détectées.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ── Configuration ──────────────────────────────────────────────────────────

const PROJECT_ROOT = path.resolve(__dirname, '..');

/** Extensions de fichiers à scanner */
const GLOB = '-g "*.tsx" -g "*.ts"';

/** Répertoires à exclure */
const EXCLUDE = '-g "!node_modules/**" -g "!dist/**" -g "!*.test.*" -g "!*.spec.*" -g "!*.d.ts"';

/**
 * Patterns de violation.
 * Chaque entrée :
 *   id        : Identifiant unique pour le rapport
 *   severity  : 'CRITICAL' | 'WARNING'
 *   title     : Titre explicite
 *   search    : Pattern ripgrep
 *   flags     : Flags ripgrep complémentaires
 *   maxLines  : Nombre max de résultats (0 = illimité)
 */
const CHECKS = [
  // ═══ CRITICAL — Slug technique dans le rendu ═══

  {
    id: 'SECTION_TYPE_FALLBACK',
    severity: 'CRITICAL',
    title: 'section.type utilisé comme fallback texte dans le rendu',
    description:
      'Les expressions `|| section.type` ou `|| sectionType` dans du JSX font ' +
      'apparaître des slugs techniques (hero_fullscreen, bento_services...) ' +
      'dans l\'interface utilisateur.',
    search: `\\|\\|\\s+section\\.type(\\s*[,})]|\\s*$)`,
    flags: '-g "*.tsx" -g "*.ts"',
  },
  {
    id: 'SECTION_TYPE_BRUT',
    severity: 'CRITICAL',
    title: 'section.type affiché directement (sans lookup ni traduction)',
    description:
      'Les expressions qui utilisent `section.type` comme valeur texte sans ' +
      'passer par SECTION_TYPE_LABELS ou une traduction i18n exposent le slug ' +
      'technique à l\'utilisateur.',
    search: '\\{[^}]*section\\.type[^}]*\\}',
    flags: '-g "*.tsx"',
    exclude: 'SECTION_TYPE_LABELS|typeInfo|LAYOUT_HINTS|switch|case',
  },
  {
    id: 'SECTION_ID_VISIBLE',
    severity: 'CRITICAL',
    title: 'section.id affiché dans le DOM (ID Firestore visible)',
    description:
      'Les IDs de documents Firestore (section.id) ne doivent pas être affichés ' +
      'dans le DOM. Ils exposent des identifiants techniques de la base de données.',
    search: 'section\\.id\\s*}',
    flags: '-g "*.tsx"',
  },

  // ═══ WARNING — Transformation slug → texte ═══

  {
    id: 'REPLACE_SLUG',
    severity: 'WARNING',
    title: 'Transformation de slug par replace(_/g)',
    description:
      'Les chaînes `.replace(/_/g, \' \')` ou `.replace(/_/g, \'-\')` ' +
      'transforment un slug technique en pseudo-texte au lieu d\'utiliser ' +
      'un libellé métier explicite.',
    search: 'replace\\(/_/g',
    flags: '-g "*.tsx" -g "*.ts"',
  },
  {
    id: 'CURRENT_WIDTH_FALLBACK',
    severity: 'WARNING',
    title: 'currentWidth utilisé comme fallback texte',
    description:
      'Les expressions `|| currentWidth` dans le rendu font apparaître ' +
      'les slugs techniques de largeur (narrow, standard, wide, full).',
    search: `\\|\\|\\s+currentWidth\\b`,
    flags: '-g "*.tsx"',
  },
  {
    id: 'WIDTH_KEY_FALLBACK',
    severity: 'WARNING',
    title: 'p.key utilisé comme fallback texte de badge',
    description:
      'Les expressions `|| p.key` dans des badges de largeur exposent ' +
      'les clés techniques des presets de largeur.',
    search: `\\|\\|\\s+p\\.key\\b`,
    flags: '-g "*.tsx"',
  },
  {
    id: 'CONTAINER_WIDTH_FALLBACK',
    severity: 'WARNING',
    title: 'containerWidth utilisé comme texte visible',
    description:
      'Les valeurs brutes de containerWidth (narrow, standard, wide, full) ' +
      'ne doivent pas être affichées directement.',
    search: `containerWidth\\s*\\|\\|\\s*['\"][a-z]+['\"]`,
    flags: '-g "*.tsx"',
  },

  // ═══ Native additions — checks added during check_technical_slugs_native.cjs alignment ═══

  {
    id: 'SECTION_ID_TXT',
    severity: 'CRITICAL',
    title: 'section.id utilisé comme texte (hors attributs autorisés)',
    description:
      'Les expressions JSX qui utilisent `section.id` sans wrapper de ' +
      'traduction ou sans être dans un attribut id/key peuvent exposer ' +
      'l\'ID Firestore comme texte visible.',
    search: '\\{[^}]*section\\.id[^}]*\\}',
    flags: '-g "*.tsx"',
    exclude: 'key=\\{section\\.id\\}|id=\\{section\\.id\\}|id=\\{section\\.anchorId|typeInfo|onClick=\\{|onDelete\\(|useSortable\\(|data-testid|console\\.',
  },
  {
    id: 'STOCKS_UNITS_BRUT',
    severity: 'CRITICAL',
    title: 'STOCKS.UNITS ou clé technique dans l\'UI (hors t())',
    description:
      'Les clés techniques comme `stocks.stockFields.xxx` ne doivent pas ' +
      'apparaître comme texte visible. Elles doivent passer par `t()` pour ' +
      'être traduites en libellés métier.',
    search: 'STOCKS\\.UNITS|stocks\\.stockFields',
    flags: '-g "*.tsx" -g "*.ts"',
    exclude: 't\\(',
  },
  {
    id: 'SORT_NAME_BRUT',
    severity: 'WARNING',
    title: 'sort_name utilisé sans t() dans le rendu',
    description:
      'La clé technique `sort_name` ne doit pas apparaître comme texte ' +
      'visible. Elle doit être encapsulée dans un appel `t(\'sort_name\')` ' +
      'pour afficher le libellé métier "Nom".',
    search: 'sort_name',
    flags: '-g "*.tsx" -g "*.ts"',
    exclude: 't\\(',
  },
];

// ── Helpers ─────────────────────────────────────────────────────────────────

function runRipgrep(pattern, flags) {
  const excludeArg = EXCLUDE;
  const globArg = flags || GLOB;

  const cmd = `rg -n --no-heading ${globArg} ${excludeArg} -e "${pattern}"`;

  try {
    const stdout = execSync(cmd, {
      cwd: PROJECT_ROOT,
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
      stdio: ['pipe', 'pipe', 'pipe'],
      // Allow non-zero exit for no matches
      windowsHide: true,
    });
    return stdout.trim().split('\n').filter(Boolean);
  } catch (err) {
    // ripgrep returns exit code 1 when no matches found
    if (err.status === 1) return [];
    // For other errors (e.g. binary match), log but don't crash
    if (err.stderr) {
      const stderr = err.stderr.toString();
      if (!stderr.includes('no such file') && !stderr.includes('Permission denied')) {
        console.error(`⚠  rg stderr: ${stderr}`);
      }
    }
    return [];
  }
}

/**
 * Unified filter: combined static + regex + isFalsePositive() exclusions.
 * Used by BOTH ripgrep mode and native mode.
 */
function filterResults(results, check) {
  const { id, exclude } = check;

  return results.filter((line) => {
    // ── Static exclusions ──
    if (line.includes('SECTION_TYPE_LABELS')) return false;
    if (line.includes('typeInfo?.label')) return false;
    if (line.includes('LAYOUT_HINTS')) return false;
    if (line.includes('//')) {
      const commentIndex = line.indexOf('//');
      const beforeComment = line.substring(0, commentIndex).trim();
      if (!beforeComment) return false;
    }

    // ── Check-specific regex exclusion ──
    if (exclude) {
      const excludeRegex = new RegExp(exclude);
      if (excludeRegex.test(line)) return false;
    }

    // ── Global false positive exclusions ──
    // Keys inside t() calls are properly translated
    if (/t\(/.test(line)) return false;
    // Test attributes, not visible text
    if (/data-testid/.test(line)) return false;
    // Console logs, not UI
    if (/console\./.test(line)) return false;
    // Test files (extract filename from "file:line: code" format)
    const filePart = line.split(':')[0] || '';
    if (/\.test\./.test(filePart) || /\.spec\./.test(filePart)) return false;

    // ── Per-check specific exclusions ──
    if (id === 'SECTION_TYPE_BRUT' && /type=\{section\.type/.test(line)) return false;
    if (id === 'SECTION_ID_VISIBLE') {
      if (/key=\{section\.id\}/.test(line) || /id=\{section\.id\}/.test(line)) return false;
      if (/id=\{section\.anchorId/.test(line)) return false;
      if (/useSortable\(/.test(line)) return false;
    }
    if (id === 'SECTION_ID_TXT') {
      if (/onClick=\{/.test(line) || /onDelete\(/.test(line) || /useSortable\(/.test(line)) return false;
    }
    if (id === 'SORT_NAME_BRUT') {
      // Translation key definitions (sort_name:) and string references ('sort_name' or "sort_name")
      if (/sort_name:/.test(line) || /'sort_name'/.test(line) || /"sort_name"/.test(line)) return false;
    }

    return true;
  });
}

// ── Main ────────────────────────────────────────────────────────────────────

function hasRipgrep() {
  try {
    execSync('rg --version', { stdio: 'pipe', windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * Native scanner — used when ripgrep is not available.
 * Scans files with fs.readFileSync + regex, matching the same patterns.
 */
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
  } catch (e) { /* skip unreadable */ }
  return results;
}

// isFalsePositive() removed — its logic is now fully integrated into filterResults() above.
// Both ripgrep mode and native mode use filterResults() for unified exclusions.

/**
 * Native scan: scan all matching files with fs + regex.
 * Collects raw matches, then passes through filterResults() for
 * the same unified exclusions as ripgrep mode.
 */
function runNativeScan(check) {
  const pattern = check.search;
  // Convert ripgrep-style pattern to RegExp
  // Remove outer escaped quotes and flags
  const regexStr = pattern.replace(/^['"]|['"]$/g, '');
  const regex = new RegExp(regexStr);
  
  // Determine file extension filter
  const flags = check.flags || '-g "*.tsx" -g "*.ts"';
  const hasTsx = flags.includes('*.tsx');
  const hasTs = flags.includes('*.ts');
  
  const srcDir = path.join(PROJECT_ROOT, 'src');
  const files = getAllFiles(srcDir, (name) => {
    if (hasTsx && name.endsWith('.tsx')) return true;
    if (hasTs && name.endsWith('.ts')) return true;
    return false;
  });
  
  // Collect ALL raw matches first
  const rawResults = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (regex.test(lines[i])) {
        const relPath = path.relative(PROJECT_ROOT, file);
        rawResults.push(`${relPath}:${i + 1}: ${lines[i].trim()}`);
      }
    }
  }
  
  // Apply unified filter (same as ripgrep mode)
  return filterResults(rawResults, check);
}

function main() {
  const useNative = !hasRipgrep();

  console.log('');
  console.log('══════════════════════════════════════════════════════════');
  console.log('  Règle Capitale — Vérification des slugs techniques');
  console.log(useNative
    ? '  Mode natif (fs+regex) — ripgrep non disponible'
    : '  Mode ripgrep (rapide)');
  console.log('══════════════════════════════════════════════════════════');
  console.log('');

  let totalViolations = 0;
  let criticalCount = 0;
  let warningCount = 0;
  const allFindings = [];

  for (const check of CHECKS) {
    process.stdout.write(`  🔍 ${check.title}... `);

    const results = useNative ? runNativeScan(check) : runRipgrep(check.search, check.flags);
    const filtered = useNative ? results : filterResults(results, check);

    if (filtered.length === 0) {
      console.log('✅');
    } else {
      console.log(`❌ ${filtered.length} violation(s)`);
      totalViolations += filtered.length;
      if (check.severity === 'CRITICAL') criticalCount += filtered.length;
      else warningCount += filtered.length;

      allFindings.push({ check, results: filtered });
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

  // ── Rapport détaillé ──

  console.log('  📋 RAPPORT DÉTAILLÉ DES VIOLATIONS');
  console.log('');

  for (const { check, results } of allFindings) {
    const badge = check.severity === 'CRITICAL' ? '🔴 CRITICAL' : '🟡 WARNING';
    console.log(`  ─── ${badge} — ${check.title} ───`);
    console.log(`  ${check.description}`);
    console.log('');

    for (const line of results) {
      const match = line.match(/^([^:]+):(\d+):\s*(.+)/);
      if (match) {
        const [, file, lineNum, code] = match;
        console.log(`    📄 ${file}:${lineNum}`);
        console.log(`       ${code.trim()}`);
        console.log('');
      } else {
        console.log(`    ${line}`);
        console.log('');
      }
    }
  }

  // ── Résumé ──

  console.log('  ─── RÉSUMÉ ───');
  console.log(`    🔴 Violations critiques : ${criticalCount}`);
  console.log(`    🟡 Avertissements       : ${warningCount}`);
  console.log(`    📊 Total                : ${totalViolations}`);
  console.log('');

  const exitCode = criticalCount > 0 ? 1 : 0;

  if (exitCode === 1) {
    console.log('  ❌ ÉCHEC — Des violations critiques doivent être corrigées.');
    console.log('');
    console.log('  💡 Conseil : Remplacez les slugs techniques par des libellés');
    console.log('     métier via SECTION_TYPE_LABELS[type] || \'Section\'.');
    console.log('');
  } else {
    console.log('  ⚠️  Succès avec avertissements — vérifiez les warnings.');
    console.log('');
  }

  process.exit(exitCode);
}

main();
