/**
 * CLI EXÉCUTABLE DE MIGRATION & RÉPARATION : RELATIONS MEMBRE ↔ CHEVAL
 *
 * Utilisation :
 *   npx tsx scripts/migrateHorseOwnership.ts --dry-run
 *   npx tsx scripts/migrateHorseOwnership.ts --execute [--confirm]
 *   npx tsx scripts/migrateHorseOwnership.ts --resume --migration-id <id>
 *   npx tsx scripts/migrateHorseOwnership.ts --email <admin@ces.ma> --password <pwd>
 *
 * Ce script s'exécute exclusivement en environnement Node / Admin contrôlé.
 * Il ne doit JAMAIS être appelé depuis le frontend React.
 */

import readline from 'readline';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../src/lib/firebase';
import firebaseConfigJSON from '../firebase-applet-config.json';
import { HorseDataMigrationService } from './horseDataMigrationService';

const args = process.argv.slice(2);
const IS_EXECUTE = args.includes('--execute');
const IS_CONFIRM = args.includes('--confirm');
const IS_RESUME = args.includes('--resume');

const TARGET_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || firebaseConfigJSON.projectId || 'centre-equestre-safi';
const IS_EMULATOR = !!process.env.FIRESTORE_EMULATOR_HOST;

const migrationIdArgIdx = args.indexOf('--migration-id');
const MIGRATION_ID = migrationIdArgIdx !== -1 ? args[migrationIdArgIdx + 1] : undefined;

const emailArgIdx = args.indexOf('--email');
const CLI_EMAIL = emailArgIdx !== -1 ? args[emailArgIdx + 1] : process.env.ADMIN_EMAIL;

const passArgIdx = args.indexOf('--password');
const CLI_PASSWORD = passArgIdx !== -1 ? args[passArgIdx + 1] : process.env.ADMIN_PASSWORD;

async function askConfirmation(query: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(`${query} (o/N) : `, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase() === 'o' || answer.trim().toLowerCase() === 'oui');
    });
  });
}

async function ensureAuthenticated() {
  if (CLI_EMAIL && CLI_PASSWORD) {
    console.log(`🔐 Connexion administrative en cours (${CLI_EMAIL})...`);
    await signInWithEmailAndPassword(auth, CLI_EMAIL, CLI_PASSWORD);
    console.log(`✅ Authentifié avec succès en tant que : ${auth.currentUser?.email}\n`);
    return;
  }

  // Si on est sur l'émulateur, aucune authentification requise
  if (IS_EMULATOR) {
    console.log('🧪 Connexion active sur Firestore Emulator :', process.env.FIRESTORE_EMULATOR_HOST);
    return;
  }
}

async function main() {
  console.log('\n============================================================');
  console.log('🐴 CENTRE ÉQUESTRE SAFI - MIGRATION DES RELATIONS MEMBRE ↔ CHEVAL');
  console.log('============================================================');
  console.log(`📌 Environnement cible  : ${IS_EMULATOR ? '🧪 ÉMULATEUR LOCAL' : '🌐 CLOUD / PRODUCTION'}`);
  console.log(`🎯 Project ID           : ${TARGET_PROJECT_ID}`);
  console.log('============================================================\n');

  try {
    await ensureAuthenticated();
  } catch (authErr: any) {
    console.warn(`⚠️ Échec de la pré-authentification : ${authErr.message || authErr}\n`);
  }

  if (IS_EXECUTE) {
    console.log('⚠️  MODE EXÉCUTION RÉELLE DEMANDÉ');
    console.log(`    Cible : Projet [${TARGET_PROJECT_ID}] (${IS_EMULATOR ? 'Emulator' : 'PRODUCTION'})`);
    console.log('    1. Un backup JSON complet de horses et members sera créé.');
    console.log('    2. Les anomalies détectées seront corrigées par lots atomiques (max 450).');
    console.log('    3. Les rapports avant/après (JSON & CSV) seront scrupuleusement conservés.');
    console.log('    4. Un re-audit automatique sera exécuté après réparation.\n');

    if (!IS_CONFIRM) {
      if (!IS_EMULATOR) {
        console.log(`🚨 GARDE-FOU PRODUCTION : Vous ciblez le projet réel [${TARGET_PROJECT_ID}] !`);
      }
      const confirmed = await askConfirmation(`Confirmez-vous le lancement de la réparation sur [${TARGET_PROJECT_ID}] ?`);
      if (!confirmed) {
        console.log('❌ Opération annulée par l’administrateur.');
        process.exit(0);
      }
    }

    console.log('\n🚀 Lancement de la migration réparatrice...');
    const result = await HorseDataMigrationService.executeDataMigration(db as any, {
      migrationId: MIGRATION_ID,
      resume: IS_RESUME,
    });

    console.log('\n✅ RÉSULTAT DE L’EXÉCUTION :');
    console.log(`   - Migration ID         : ${result.migrationId}`);
    console.log(`   - Projet Firestore     : ${TARGET_PROJECT_ID}`);
    console.log(`   - Chevaux analysés     : ${result.scannedHorses}`);
    console.log(`   - Membres analysés     : ${result.scannedMembers}`);
    console.log(`   - Anomalies traitées   : ${result.anomaliesCount}`);
    console.log(`   - Écritures réelles    : ${result.executedWrites}`);
    console.log(`   - Backup sauvegardé    : ${result.backupPath || 'N/A'}`);
    console.log(`   - Rapport AVANT (JSON) : ${result.jsonReportPath || 'N/A'}`);
    console.log(`   - Rapport AVANT (CSV)  : ${result.csvReportPath || 'N/A'}`);
    console.log(`   - Rapport APRÈS (JSON) : migrations/reports/${result.migrationId}_re_audit_dryrun.json`);
    console.log(`   - Re-audit final       : ${result.reAuditPassed ? 'SUCCÈS (0 anomalie résiduelle)' : 'ÉCHEC (anomalies restantes)'}`);

    if (!result.reAuditPassed) {
      console.error('\n⚠️ AVERTISSEMENT : Le re-audit a détecté des anomalies persistantes. Consultez le rapport JSON.');
      process.exit(1);
    }
  } else {
    console.log('🔍 MODE AUDIT DRY-RUN (LECTURE SEULE - 0 ÉCRITURE)');
    console.log('   Analyse des documents Firestore en cours...\n');

    let result;
    try {
      result = await HorseDataMigrationService.auditDataConsistency(db as any, {
        migrationId: MIGRATION_ID,
      });
    } catch (err: any) {
      if (err.code === 'permission-denied') {
        console.error('❌ Accès refusé (permission-denied) par firestore.rules.');
        console.error('\nPour exécuter la migration administrative :');
        console.error('  1. Option Staff : npx tsx scripts/migrateHorseOwnership.ts --email <admin@ces.ma> --password <pwd>');
        console.error('  2. Option Émulateur : $env:FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; npx tsx scripts/migrateHorseOwnership.ts --dry-run');
        console.error('  3. Option Env : définissez ADMIN_EMAIL et ADMIN_PASSWORD dans votre terminal.');
        process.exit(1);
      }
      throw err;
    }

    console.log('📊 RAPPORT D’AUDIT DRY-RUN :');
    console.log(`   - Migration ID      : ${result.migrationId}`);
    console.log(`   - Chevaux analysés  : ${result.scannedHorses}`);
    console.log(`   - Membres analysés  : ${result.scannedMembers}`);
    console.log(`   - Anomalies trouvées: ${result.anomaliesCount}`);
    console.log(`   - Écritures écrites : 0 (Garanti Dry-Run)`);
    console.log(`   - Rapport JSON      : ${result.jsonReportPath || 'N/A'}`);
    console.log(`   - Rapport CSV       : ${result.csvReportPath || 'N/A'}\n`);

    if (result.anomaliesCount > 0) {
      console.log('Détail des anomalies :');
      result.anomalies.slice(0, 10).forEach((a, i) => {
        console.log(`   ${i + 1}. [${a.collection}] ${a.docId} (${a.type}): ${a.description}`);
      });
      if (result.anomaliesCount > 10) {
        console.log(`   ... et ${result.anomaliesCount - 10} autre(s) anomalie(s) dans le fichier CSV.`);
      }
      console.log('\n👉 Pour appliquer les réparations, exécutez :');
      console.log(`   npx tsx scripts/migrateHorseOwnership.ts --execute --migration-id ${result.migrationId}`);
    } else {
      console.log('✨ Aucune anomalie détectée. La base de données est 100% cohérente !');
    }
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('\n💥 Erreur fatale lors de l’exécution du script de migration :', err);
  process.exit(1);
});
