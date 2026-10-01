import { test, expect } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { loginAsEmulatorAdmin } from './helpers/auth';

test('admin emulator can access showcase settings with seeded hero', async ({ page }) => {
  // 1. Connexion admin via LoginModal réel contre Firebase Auth Emulator
  await loginAsEmulatorAdmin(page);

  // 2. Navigation vers /admin/showcase
  await page.goto('/admin/showcase');

  // 3. Vérifier que l'URL cible exactement /admin/showcase
  await expect(page).toHaveURL(/\/admin\/showcase$/);

  // 4. Vérifier l'absence de redirection vers / ou /admin/dashboard
  expect(page.url()).not.toBe('http://127.0.0.1:3000/');
  expect(page.url()).not.toContain('/admin/dashboard');

  // 5. Vérifier que le titre ou l'en-tête Paramètres de la vitrine est visible
  const showcaseNavItem = page.getByRole('link', { name: /paramètres de la vitrine/i });
  await expect(showcaseNavItem).toBeVisible();

  // 6. Vérifier que le bouton « Ajouter une section » est visible et actif
  // Justification .first() : ShowcaseManager expose le bouton dans l'en-tête principal ainsi que dans ses vues contextuelles
  const addSectionButton = page.getByRole('button', { name: /ajouter une section/i }).first();
  await expect(addSectionButton).toBeVisible();
  await expect(addSectionButton).toBeEnabled();

  // 7. Vérifier que la section Hero seedée « Centre Équestre de Safi » est visible
  // Justification .first() : le nom du centre équestre apparaît dans l'en-tête global et dans la carte de section Hero (h4)
  const heroSectionItem = page.getByText('Centre Équestre de Safi', { exact: true }).first();
  await expect(heroSectionItem).toBeVisible();

  // 8. Générer une capture desktop complète hors du dépôt Git
  const screenshotPath = path.join(os.tmpdir(), 'admin-showcase-emulator.png');
  await page.screenshot({
    path: screenshotPath,
    fullPage: true,
  });

  // Vérifier que le fichier image existe et possède une taille valide
  expect(fs.existsSync(screenshotPath)).toBe(true);
  const fileStats = fs.statSync(screenshotPath);
  expect(fileStats.size).toBeGreaterThan(0);
});
