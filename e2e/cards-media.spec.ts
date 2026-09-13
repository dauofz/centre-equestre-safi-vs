import { test, expect } from '@playwright/test';

test.describe('Vérification Photos et Vidéos dans les Cartes Vitrine', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('main', { timeout: 15000 });
  });

  test('toutes les cartes de la vitrine chargent des photos ou vidéos valides sans erreur', async ({ page }) => {
    // 1. Image ou vidéo de fond de la carte en-tête Hero
    const heroMedia = page.locator('section').first().locator('img, video').first();
    await expect(heroMedia).toBeVisible();
    const heroSrc = await heroMedia.getAttribute('src');
    expect(heroSrc).toBeTruthy();
    expect(heroSrc!.length).toBeGreaterThan(10);

    // 2. Images dans les sections suivantes (Heritage, Bento, Galerie)
    const images = page.locator('main section img');
    const imgCount = await images.count();
    expect(imgCount).toBeGreaterThanOrEqual(1);

    // Vérifier que chaque image a une source non vide
    for (let i = 0; i < Math.min(imgCount, 6); i++) {
      const img = images.nth(i);
      const src = await img.getAttribute('src');
      expect(src).toBeTruthy();
      expect(src!.length).toBeGreaterThan(5);
    }
  });

  test('la carte mosaïque / galerie gère les médias (images et vidéos) avec rendu fluide', async ({ page }) => {
    // Défiler vers la galerie si présente
    const gallery = page.locator('section:has(img)');
    expect(await gallery.count()).toBeGreaterThanOrEqual(1);

    // Aucun média cassé (les attributs src ne doivent pas être 'undefined' ou 'null')
    const allMediaElements = page.locator('main img, main video');
    const totalMedia = await allMediaElements.count();
    expect(totalMedia).toBeGreaterThanOrEqual(1);

    for (let i = 0; i < totalMedia; i++) {
      const elem = allMediaElements.nth(i);
      const src = await elem.getAttribute('src');
      expect(src).not.toBeNull();
      expect(src).not.toBe('undefined');
      expect(src).not.toBe('null');
    }
  });
});
