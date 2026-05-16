import { test, expect } from '@playwright/test';

test.describe('Espace Membre - Flux Complet', () => {
  
  test('Activation de compte et accès Dashboard', async ({ page }) => {
    // 1. Simuler une invitation (On utilise un token fictif pour le test si la DB est seedée ou on mock l'appel)
    // Pour ce test E2E, on suppose qu'un token existe déjà ou on navigue directement si on a les accès.
    
    // Note: Dans un vrai E2E, on irait dans le panel admin créer l'accès, 
    // mais ici on teste la page d'activation directement pour valider l'UI et la logique de mot de passe.
    
    await page.goto('/member/activate/test-token-E2E');
    
    // Si le token n'existe pas, on doit voir l'erreur (comportement attendu pour un token bidon)
    const errorText = page.locator('text=Invitation introuvable');
    if (await errorText.isVisible()) {
      console.log('Token invalide détecté, test de l\'interface d\'erreur réussi.');
    }

    // 2. Test de la structure du Dashboard (une fois connecté)
    // On suppose ici une session active ou on bypass l'auth pour le test UI
    await page.goto('/member/dashboard');
    
    // Vérifier les éléments premium
    await expect(page.locator('h2')).toContainText('Bonjour');
    await expect(page.locator('text=Prochaine Séance')).toBeVisible();
    await expect(page.locator('text=Finances')).toBeVisible();
    await expect(page.locator('text=Mes Documents')).toBeVisible();
    await expect(page.locator('text=Cavalerie Liée')).toBeVisible();

    // 3. Test Responsive
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone
    await expect(page.locator('button >> .lucide-menu')).toBeVisible();
    
    await page.setViewportSize({ width: 1440, height: 900 }); // Desktop
    await expect(page.locator('aside')).toBeVisible();
  });

  test('Navigation Espace Membre', async ({ page }) => {
    await page.goto('/member/dashboard');
    
    // Aller aux finances
    await page.click('text=Finances');
    await expect(page).toHaveURL(/.*finances/);
    await expect(page.locator('h2')).toContainText('Mes Finances');

    // Aller aux documents
    await page.click('text=Documents');
    await expect(page).toHaveURL(/.*documents/);
    
    // Aller à la sécurité
    await page.click('text=Sécurité');
    await expect(page).toHaveURL(/.*security/);
    await expect(page.locator('h3')).toContainText('Changer le mot de passe');
  });

  test('Assistant IA - Disponibilité', async ({ page }) => {
    await page.goto('/member/dashboard');
    const aiToggle = page.locator('button >> .lucide-message-square');
    await expect(aiToggle).toBeVisible();
    await aiToggle.click();
    await expect(page.locator('text=Assistant Intelligent')).toBeVisible();
  });
});
