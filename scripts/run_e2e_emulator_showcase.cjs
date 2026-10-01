/**
 * Runner Playwright E2E avec émulateurs Firebase pour les tests métier Vitrine (Showcase).
 *
 * Exécute sous Firestore & Auth Emulator :
 * 1. Initialisation déterministe : npx tsx scripts/seed_emulator_data.ts
 * 2. Exécution ciblée de la spec Playwright passée en argument unique avec --reporter=line
 *
 * Usage strict :
 * node scripts/run_e2e_emulator_showcase.cjs e2e/nom-du-test.spec.ts
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const args = process.argv.slice(2);

// 1. Contrôle strict du nombre d'arguments
if (args.length !== 1) {
  console.error('Erreur: Exactement un argument de chemin de spec est requis.');
  console.error('Usage: node scripts/run_e2e_emulator_showcase.cjs e2e/nom-du-test.spec.ts');
  process.exit(1);
}

const rawArg = args[0];

// 2. Normalisation des antislashs Windows en slashs
const normalizedSpecPath = rawArg.replace(/\\/g, '/');

// 3. Liste de rejet impérative des caractères et motifs d'injection de commande ou traversée
const forbiddenCharacters = [
  { token: '..', desc: 'traversée de répertoire (..)' },
  { token: ' ', desc: 'espace' },
  { token: "'", desc: 'guillemet simple' },
  { token: '"', desc: 'guillemet double' },
  { token: ';', desc: 'point-virgule (;)' },
  { token: '&', desc: 'esperluette (&)' },
  { token: '|', desc: 'pipe (|)' },
  { token: '$', desc: 'dollar ($)' },
  { token: '`', desc: 'backtick (`)' },
  { token: '(', desc: 'parenthèse ouvrante (() ' },
  { token: ')', desc: 'parenthèse fermante ())' },
  { token: '<', desc: 'chevron ouvrant (<)' },
  { token: '>', desc: 'chevron fermant (>)' },
];

for (const { token, desc } of forbiddenCharacters) {
  if (normalizedSpecPath.includes(token)) {
    console.error(`Erreur: Le chemin de spec contient un motif interdit (${desc}): "${normalizedSpecPath}"`);
    process.exit(1);
  }
}

// 4. Validation exacte par expression régulière stricte
const SPEC_PATH_REGEX = /^e2e\/[A-Za-z0-9_./-]+\.spec\.ts$/;
if (!SPEC_PATH_REGEX.test(normalizedSpecPath)) {
  console.error(`Erreur: Le chemin de la spec ne respecte pas le format strict (^e2e\\/[A-Za-z0-9_./-]+\\.spec\\.ts$): "${normalizedSpecPath}"`);
  process.exit(1);
}

// 5. Résolution absolue textuelle et existence physique
const e2eDirectoryResolved = path.resolve(process.cwd(), 'e2e');
const resolvedSpecPath = path.resolve(process.cwd(), normalizedSpecPath);

if (!fs.existsSync(resolvedSpecPath)) {
  console.error(`Erreur: Le fichier spec spécifié n'existe pas : "${resolvedSpecPath}"`);
  process.exit(1);
}

const stat = fs.statSync(resolvedSpecPath);
if (!stat.isFile()) {
  console.error(`Erreur: La cible spécifiée n'est pas un fichier : "${resolvedSpecPath}"`);
  process.exit(1);
}

// 6. Confinement réel après résolution des liens symboliques (symlinks)
const realE2eDirectory = fs.realpathSync(e2eDirectoryResolved);
const realSpecPath = fs.realpathSync(resolvedSpecPath);

const relativeToRealE2E = path.relative(realE2eDirectory, realSpecPath);

if (
  !relativeToRealE2E ||
  relativeToRealE2E === '' ||
  relativeToRealE2E.startsWith('..') ||
  path.isAbsolute(relativeToRealE2E)
) {
  console.error(
    `Erreur: Le chemin réel résolu ("${realSpecPath}") n'est pas strictement confiné sous le répertoire e2e réel ("${realE2eDirectory}").`
  );
  process.exit(1);
}

const realE2ePrefix = realE2eDirectory.endsWith(path.sep) ? realE2eDirectory : `${realE2eDirectory}${path.sep}`;
if (!realSpecPath.startsWith(realE2ePrefix)) {
  console.error(
    `Erreur: Le chemin réel résolu ("${realSpecPath}") ne se trouve pas strictement sous le vrai dossier e2e ("${realE2ePrefix}").`
  );
  process.exit(1);
}

// 7. Configuration cross-platform et assainissement de l'environnement enfant
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const env = {
  ...process.env,
  VITE_USE_EMULATORS: 'true',
};

// Suppression stricte de toute clé ou identifiant distant pour garantir l'étanchéité totale
delete env.GOOGLE_APPLICATION_CREDENTIALS;
delete env.VITE_FIREBASE_CONFIG;
delete env.VITE_GEMINI_API_KEY;

// 8. Commande interne : seed déterministe suivi de la spec ciblée
const innerCommand = `npx tsx scripts/seed_emulator_data.ts && npx playwright test ${normalizedSpecPath} --reporter=line`;
const quotedInnerCommand = `"${innerCommand}"`;

const fullCommand = `${npxCmd} firebase-tools emulators:exec --project centre-equestre-safi --only firestore,auth ${quotedInnerCommand}`;

// 9. Exécution synchrone et propagation du code de sortie réel
const result = spawnSync(fullCommand, {
  stdio: 'inherit',
  env,
  shell: true,
});

process.exit(result.status !== null ? result.status : 1);
