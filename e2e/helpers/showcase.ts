import { Page, Locator, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import os from 'os';

/**
 * Tente d'ouvrir l'éditeur d'une section Vitrine dans ShowcaseManager.
 *
 * NOTE IMPORTANTE : Aucun sélecteur ou libellé de carte n'est inventé ou supposé ici.
 * Cette fonction échoue délibérément de manière explicite et pédagogique tant que
 * le micro-lot VIT-02 n'a pas confirmé les sélecteurs réels de l'interface Hero
 * ou qu'un attribut stable (tel que data-section-type) n'a pas été ajouté.
 */
export async function openShowcaseSectionEditor(
  _page: Page,
  sectionType: string,
): Promise<void> {
  throw new Error(
    `[openShowcaseSectionEditor] Impossible d'ouvrir la section "${sectionType}" : ` +
    `aucun sélecteur stable n'est encore confirmé dans l'interface ShowcaseManager. ` +
    `Le micro-lot VIT-02 doit confirmer les sélecteurs réels du Hero ou ajouter un attribut stable (ex: data-section-type).`
  );
}

/**
 * Enregistre et ferme l'éditeur de section en utilisant des locators explicitement fournis par la spec appelante.
 * Ne fait aucune hypothèse sur les libellés réels des boutons ou surfaces.
 */
export async function saveAndCloseSectionEditor(
  saveButton: Locator,
  editorSurface: Locator,
): Promise<void> {
  await expect(saveButton).toBeVisible({ timeout: 10000 });
  await expect(saveButton).toBeEnabled({ timeout: 15000 });
  await saveButton.click();
  await expect(editorSurface).toBeHidden({ timeout: 15000 });
}

/**
 * Enregistre les modifications sans fermer l'éditeur (appliquer) en utilisant des locators
 * explicitement fournis par la spec appelante.
 * Ne fait aucune hypothèse sur les libellés réels des boutons ou indicateurs.
 */
export async function saveAndKeepOpenSectionEditor(
  applyButton: Locator,
  confirmation: Locator,
): Promise<void> {
  await expect(applyButton).toBeVisible({ timeout: 10000 });
  await expect(applyButton).toBeEnabled({ timeout: 15000 });
  await applyButton.click();
  await expect(confirmation).toBeVisible({ timeout: 15000 });
}

/**
 * Capture d'écran temporaire enregistrée uniquement dans le répertoire temporaire de l'OS (hors dépôt Git).
 * Valide l'existence et la non-vacuité du fichier image avec capture pleine page (fullPage: true).
 */
export async function takeTemporaryShowcaseScreenshot(
  page: Page,
  name: string,
): Promise<{ path: string; size: number }> {
  const sanitizedName = name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const screenshotPath = path.join(os.tmpdir(), `${sanitizedName}.png`);

  await page.screenshot({ path: screenshotPath, fullPage: true });

  if (!fs.existsSync(screenshotPath)) {
    throw new Error(`[takeTemporaryShowcaseScreenshot] Le screenshot n'a pas été créé au chemin attendu : ${screenshotPath}`);
  }

  const stats = fs.statSync(screenshotPath);
  if (stats.size === 0) {
    throw new Error(`[takeTemporaryShowcaseScreenshot] Le screenshot créé est vide (0 octet) : ${screenshotPath}`);
  }

  return { path: screenshotPath, size: stats.size };
}
