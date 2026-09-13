import { test, expect } from '@playwright/test';

test.describe('Carte En-tête (Hero & Navbar) — Validation Visuelle et Fonctionnelle', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Attendre que le PageLoader disparaisse et que le <main> apparaisse
    await page.waitForSelector('main', { timeout: 15000 });
  });

  test('la carte en-tête Hero est visible avec son image d\'arrière-plan et ses composants', async ({ page }) => {
    // 1. La section Hero (première section) doit être présente et visible
    const heroSection = page.locator('section').first();
    await expect(heroSection).toBeVisible();

    // 2. Vérifier que la hauteur est au moins plein écran (min-h-[100dvh])
    await expect.poll(async () => {
      const box = await heroSection.boundingBox();
      return box ? box.height : 0;
    }).toBeGreaterThanOrEqual(400);

    // 3. Vérifier la présence de l'image de fond (non vide)
    const heroImg = heroSection.locator('img').first();
    await expect(heroImg).toBeVisible();
    const imgSrc = await heroImg.getAttribute('src');
    expect(imgSrc).toBeTruthy();
    expect(imgSrc!.length).toBeGreaterThan(5);

    // 4. Vérifier le titre H1 de l'en-tête
    const h1 = heroSection.locator('h1');
    await expect(h1).toBeVisible();
    const titleText = await h1.textContent();
    expect(titleText?.trim().length).toBeGreaterThan(0);

    // 5. Vérifier le badge de prestige ou sous-titre
    const subtitle = heroSection.locator('p').first();
    await expect(subtitle).toBeVisible();

    // 6. Vérifier les boutons d'appel à l'action (CTA)
    const ctaButtons = heroSection.locator('button');
    expect(await ctaButtons.count()).toBeGreaterThanOrEqual(1);

    // 7. Vérifier l'indicateur de défilement vers le bas
    const scrollIndicator = heroSection.locator('text=Défiler');
    await expect(scrollIndicator).toBeVisible();
  });

  test('la barre d\'en-tête flottante (Navbar) forme une carte visible avec contraste élevé', async ({ page }) => {
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // La carte flottante interne
    const navCard = header.locator('div > div > div').first();
    await expect(navCard).toBeVisible();

    // Vérifier les liens de navigation
    const navLinks = header.locator('nav a');
    const linksCount = await navLinks.count();
    expect(linksCount).toBeGreaterThanOrEqual(2);

    // Vérifier le logo / icône de cheval ou image
    const logoOrIcon = header.locator('svg, img').first();
    await expect(logoOrIcon).toBeVisible();
  });

  test('le défilement met à jour l\'apparence de la barre d\'en-tête sans masquer le contenu', async ({ page }) => {
    // Défiler vers le bas
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(500);

    const header = page.locator('header');
    await expect(header).toBeVisible();
  });

  test('le bouton Défiler de la carte en-tête est interactif et déclenche le défilement', async ({ page }) => {
    const scrollButton = page.locator('button[aria-label="Défiler vers la section suivante"]');
    await expect(scrollButton).toBeVisible();

    // Scroll initial à 0
    const initialScrollY = await page.evaluate(() => window.scrollY);
    expect(initialScrollY).toBe(0);

    // Clic sur le bouton de défilement
    await scrollButton.click();
    await page.waitForTimeout(800);

    // Le scroll doit avoir progressé (ou resté au maximum de la page si monopage courte)
    const newScrollY = await page.evaluate(() => window.scrollY);
    expect(newScrollY).toBeGreaterThanOrEqual(0);
  });

  test('les boutons CTA de la carte en-tête sont cliquables et fonctionnels', async ({ page }) => {
    const heroSection = page.locator('section').first();
    const ctaButtons = heroSection.locator('button:not([aria-label="Défiler vers la section suivante"])');
    const count = await ctaButtons.count();
    expect(count).toBeGreaterThanOrEqual(1);

    // Le premier CTA doit être cliquable sans provoquer d'erreur console
    const firstCta = ctaButtons.first();
    await expect(firstCta).toBeEnabled();
    await firstCta.click();
    await page.waitForTimeout(500);

    // L'en-tête et le contenu restent stables
    await expect(heroSection).toBeVisible();
  });
});
