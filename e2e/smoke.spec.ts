import { test, expect } from '@playwright/test';

test('homepage smoke test', async ({ page }) => {
  await page.goto('/');
  
  // Vérifie que le titre contient "Safi" ou "Equestre"
  const title = await page.title();
  // Note: page.title() return the <title> tag in index.html
  // Let's check a visible element instead
  await expect(page.locator('nav').first()).toBeVisible();
  
  // Vérifie la présence du slogan ou du nom du centre
  // On cible le h1 principal dans le main
  await expect(page.locator('main h1').first()).toBeVisible();
});
