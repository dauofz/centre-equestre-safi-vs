import { Browser, BrowserContext, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import os from 'os';

/**
 * Crée un contexte de navigation Playwright vierge simulant un visiteur public anonyme.
 *
 * Contraintes :
 * - Aucune session Admin (pas de storageState)
 * - Viewport desktop fixe : 1440 x 900
 * - Contexte isolé du navigateur
 */
export async function createPublicVisitorContext(
  browser: Browser,
): Promise<BrowserContext> {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  return context;
}

/**
 * Capture d'écran temporaire côté visiteur public, stockée hors du dépôt Git dans os.tmpdir().
 * Valide l'existence et la non-vacuité du fichier image avec capture pleine page (fullPage: true).
 */
export async function takeTemporaryPublicScreenshot(
  page: Page,
  name: string,
): Promise<{ path: string; size: number }> {
  const sanitizedName = name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const screenshotPath = path.join(os.tmpdir(), `${sanitizedName}.png`);

  await page.screenshot({ path: screenshotPath, fullPage: true });

  if (!fs.existsSync(screenshotPath)) {
    throw new Error(`[takeTemporaryPublicScreenshot] Le screenshot public n'a pas été créé au chemin attendu : ${screenshotPath}`);
  }

  const stats = fs.statSync(screenshotPath);
  if (stats.size === 0) {
    throw new Error(`[takeTemporaryPublicScreenshot] Le screenshot public créé est vide (0 octet) : ${screenshotPath}`);
  }

  return { path: screenshotPath, size: stats.size };
}
