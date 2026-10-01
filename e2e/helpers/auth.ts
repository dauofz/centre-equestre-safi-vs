import { Page, expect } from '@playwright/test';

/**
 * Connecte l'administrateur de test via le véritable formulaire LoginModal
 * contre Firebase Auth Emulator.
 */
export async function loginAsEmulatorAdmin(page: Page): Promise<void> {
  // 1. Ouvrir la page d'accueil
  await page.goto('/');

  // 2. Attendre l'affichage de la barre de navigation (le PageLoader initial dure au moins 1,5s)
  const loginButton = page.getByRole('button', { name: /s'identifier/i });
  await expect(loginButton).toBeVisible({ timeout: 20000 });
  await loginButton.click();

  // 3. Attendre l'affichage de la modale de connexion
  const submitButton = page.getByRole('button', { name: /se connecter à l'espace/i });
  await expect(submitButton).toBeVisible();

  // 4. Remplir l'identifiant administrateur (avec fallback sémantique si label non lié)
  // Justification .first() : fallback prioritaire sur le label puis l'élément input de type email
  const emailInput = page.getByLabel(/identifiant \/ e-mail/i).or(page.locator('input[type="email"]')).first();
  await emailInput.fill('admin@ces-safi.ma');

  // 5. Remplir le mot de passe administrateur (avec fallback sémantique si label non lié)
  // Justification .first() : fallback prioritaire sur le label puis l'élément input de type password
  const passwordInput = page.getByLabel(/mot de passe/i).or(page.locator('input[type="password"]')).first();
  await passwordInput.fill('E2E-admin-password-2026');

  // 6. Soumettre le formulaire
  await submitButton.click();

  // 7. Attendre le bouton « Déconnexion » attestant de la session active
  const logoutButton = page.getByRole('button', { name: /déconnexion/i });
  const errorAlert = page.getByText(/identifiants incorrects/i);

  try {
    await expect(logoutButton).toBeVisible({ timeout: 15000 });
  } catch (err) {
    if (await errorAlert.isVisible().catch(() => false)) {
      throw new Error('Échec de connexion : "Identifiants incorrects" affiché par LoginModal.');
    }
    throw err;
  }

  // 8. Attendre le lien ou accès au Panneau Admin
  const adminLink = page.getByRole('link', { name: /panneau admin/i });
  await expect(adminLink).toBeVisible();
}
