/**
 * Cross-platform E2E Firebase Emulator Admin Test Runner
 * Starts Firestore & Auth Emulators, seeds deterministic test data,
 * runs the dedicated Playwright admin smoke test, and shuts down cleanly.
 */
const { spawnSync } = require('child_process');

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const env = {
  ...process.env,
  VITE_USE_EMULATORS: 'true',
};

// Strict sanitization: ensure no remote credentials or API keys interfere
delete env.GOOGLE_APPLICATION_CREDENTIALS;
delete env.VITE_FIREBASE_CONFIG;
delete env.VITE_GEMINI_API_KEY;

const innerCommand = 'npx tsx scripts/seed_emulator_data.ts && npx playwright test e2e/admin-showcase-emulator.spec.ts --reporter=line';
const quotedInnerCommand = `"${innerCommand}"`;

const fullCommand = `${npxCmd} firebase-tools emulators:exec --project centre-equestre-safi --only firestore,auth ${quotedInnerCommand}`;

const result = spawnSync(fullCommand, {
  stdio: 'inherit',
  env,
  shell: true,
});

process.exit(result.status !== null ? result.status : 1);
