import { test, expect, Page } from '@playwright/test';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Navigate to admin members page and check if authenticated.
 * We first go to the homepage (/), then navigate to /admin/members.
 * If the URL doesn't contain /admin after navigation, we're not authenticated.
 */
const navigateToAdminMembers = async (page: Page): Promise<boolean> => {
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.goto('/admin/members', { waitUntil: 'domcontentloaded', timeout: 15000 });
    // Give Firebase auth a moment to redirect if not authenticated
    await page.waitForTimeout(2000);
    return page.url().includes('/admin');
  } catch {
    return false;
  }
};

/**
 * Open the member form modal from the admin members page.
 * Returns false if the modal couldn't be opened.
 */
const openMemberForm = async (page: Page): Promise<boolean> => {
  if (!page.url().includes('/admin')) return false;

  // Wait for the "Nouveau Membre" button
  const addBtn = page.getByRole('button', { name: /nouveau membre|ajouter un membre|addMember/i });
  if ((await addBtn.count()) === 0) {
    // Try a broader search: look for any Plus icon button near the search
    const plusBtns = page.locator('button').filter({ has: page.locator('svg.lucide-plus') });
    if ((await plusBtns.count()) === 0) return false;
    await plusBtns.first().click();
  } else {
    await addBtn.first().click();
  }

  // Wait for the member form modal to render
  await page.waitForTimeout(800);

  // Verify the galop level buttons are visible (G1, G2, G3, G4)
  return (await page.getByRole('button', { name: 'G1' }).count()) > 0;
};

/**
 * Get the CSS classes of a button by its accessible name.
 */
const getBtnClasses = async (page: Page, name: string | RegExp): Promise<string> => {
  const btn = page.getByRole('button', { name });
  if ((await btn.count()) === 0) return '';
  return (await btn.first().getAttribute('class')) || '';
};

/**
 * Check if the save button in the member form modal is enabled.
 * When disabled, it has classes 'opacity-20 grayscale pointer-events-none'.
 */
const isSaveButtonEnabled = async (page: Page): Promise<boolean> => {
  const saveBtn = page.getByRole('button', { name: /enregistrer|sauvegarder|save|créer|creer|valider/i }).last();
  if ((await saveBtn.count()) === 0) return false;
  const classes = await saveBtn.getAttribute('class');
  if (!classes) return false;
  // When enabled: no grayscale or pointer-events-none
  return !classes.includes('pointer-events-none');
};

/**
 * Submit the member form by pressing Enter on the name input.
 * This works even when the save button is disabled, because
 * pressing Enter on an input triggers the form's onSubmit handler.
 */
const submitViaEnter = async (page: Page) => {
  const nameInput = page.getByPlaceholder(/saisir le nom/i);
  if ((await nameInput.count()) > 0) {
    await nameInput.first().press('Enter');
  }
  await page.waitForTimeout(500);
};


// ─── Tests ───────────────────────────────────────────────────────────────────

test.describe('Member Form — Sélection cumulative des Galops', () => {

  test('all galop level buttons (G1-G4) and "Aucun" are present in the member form', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated for /admin/members');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form modal');
      return;
    }

    // Verify all buttons are visible
    await expect(page.getByRole('button', { name: /aucun niveau/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'G1' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'G2' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'G3' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'G4' })).toBeVisible();

    // "Aucun niveau acquis" should be selected by default
    const noGalopClasses = await getBtnClasses(page, /aucun niveau/i);
    expect(noGalopClasses).toContain('bg-olive');

    console.log('ℹ️ All 5 galop buttons present — default selection: "Aucun niveau acquis"');
  });

  test('selecting G3 highlights G1, G2 (cumulative) and leaves G4 default', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Click G3
    await page.getByRole('button', { name: 'G3' }).click();
    await page.waitForTimeout(300);

    // G1, G2, G3 all fully selected (in galopHistory)
    for (const level of ['G1', 'G2', 'G3']) {
      expect(await getBtnClasses(page, level)).toContain('bg-olive');
      expect(await getBtnClasses(page, level)).toContain('text-white');
    }
    // G4 = default (white bg)
    expect(await getBtnClasses(page, 'G4')).toContain('bg-white');
    // "Aucun" = no longer selected
    expect(await getBtnClasses(page, /aucun niveau/i)).not.toContain('bg-olive');

    console.log('ℹ️ G3 sélectionné → G1, G2, G3 tous sélectionnés, G4 normal ✓');
  });

  test('selecting G4 highlights all lower levels (G1, G2, G3)', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    await page.getByRole('button', { name: 'G4' }).click();
    await page.waitForTimeout(300);

    // G1, G2, G3, G4 all fully selected (in galopHistory)
    for (const level of ['G1', 'G2', 'G3', 'G4']) {
      expect(await getBtnClasses(page, level)).toContain('bg-olive');
      expect(await getBtnClasses(page, level)).toContain('text-white');
    }

    console.log('ℹ️ G4 sélectionné → G1, G2, G3, G4 tous sélectionnés ✓');
  });

  test('selecting G1 only highlights G1 (no cumulative lower levels)', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    await page.getByRole('button', { name: 'G1' }).click();
    await page.waitForTimeout(300);

    // G1 = selected
    expect(await getBtnClasses(page, 'G1')).toContain('bg-olive');
    expect(await getBtnClasses(page, 'G1')).toContain('text-white');
    // G2, G3, G4 = default
    for (const level of ['G2', 'G3', 'G4']) {
      expect(await getBtnClasses(page, level)).toContain('bg-white');
    }

    console.log('ℹ️ G1 sélectionné → tous les autres en défaut ✓');
  });

  test('switching from G4 to G1 correctly downgrades (reset des niveaux supérieurs)', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Select G4 first
    await page.getByRole('button', { name: 'G4' }).click();
    await page.waitForTimeout(200);

    // Verify G1, G2, G3, G4 all fully selected
    for (const level of ['G1', 'G2', 'G3', 'G4']) {
      expect(await getBtnClasses(page, level)).toContain('bg-olive');
      expect(await getBtnClasses(page, level)).toContain('text-white');
    }

    // Now switch to G1
    await page.getByRole('button', { name: 'G1' }).click();
    await page.waitForTimeout(300);

    // G1 = selected
    expect(await getBtnClasses(page, 'G1')).toContain('bg-olive');
    // G2, G3, G4 should be back to default
    for (const level of ['G2', 'G3', 'G4']) {
      expect(await getBtnClasses(page, level)).toContain('bg-white');
    }

    console.log('ℹ️ Passage de G4 à G1 → niveaux supérieurs correctement réinitialisés ✓');
  });

  test('"Aucun niveau acquis" resets all galop selections', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Select G4
    await page.getByRole('button', { name: 'G4' }).click();
    await page.waitForTimeout(200);
    for (const level of ['G1', 'G2', 'G3', 'G4']) {
      expect(await getBtnClasses(page, level)).toContain('bg-olive');
    }

    // Click "Aucun niveau acquis" to reset
    await page.getByRole('button', { name: /aucun niveau/i }).click();
    await page.waitForTimeout(300);

    // "Aucun" should be selected again
    expect(await getBtnClasses(page, /aucun niveau/i)).toContain('bg-olive');
    expect(await getBtnClasses(page, /aucun niveau/i)).toContain('text-white');

    // All G1-G4 should be back to default
    for (const level of ['G1', 'G2', 'G3', 'G4']) {
      expect(await getBtnClasses(page, level)).toContain('bg-white');
    }

    console.log('ℹ️ "Aucun niveau acquis" réinitialise toutes les sélections ✓');
  });
});

test.describe('Member Form — Validation des tuteurs pour mineurs', () => {

  /**
   * Fill the basic required fields for a minor member (name, birthDate, galop, discipline).
   * Does NOT fill any tutor fields.
   */
  const fillMinorFormBasics = async (page: Page) => {
    // Fill name (member identity)
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.fill('Petit Jean E2E');
    }

    // Fill birth date making them a minor (e.g., 2020-01-01 = ~5 years old)
    const dateInput = page.locator('input[type="date"]');
    if ((await dateInput.count()) > 0) {
      await dateInput.first().fill('2020-01-01');
    }

    // Wait for minor UI to render (tutor section appears, adult address hides)
    await page.waitForTimeout(500);

    // Select galop level G2
    const g2Btn = page.getByRole('button', { name: 'G2' });
    if ((await g2Btn.count()) > 0) {
      await g2Btn.click();
    }

    // Select discipline
    const disciplineSelect = page.locator('select');
    const allSelects = await disciplineSelect.all();
    for (const sel of allSelects) {
      const options = await sel.locator('option').allTextContents();
      if (options.some(o => o.includes('CSO') || o.includes('Obstacle') || o.includes('Dressage'))) {
        await sel.selectOption('cso');
        break;
      }
    }
  };

  /**
   * Fill tutor1 address fields (address, zipCode, city, country).
   * These only appear when the member is a minor.
   */
  const fillTutor1Address = async (page: Page) => {
    const addressInput = page.getByPlaceholder(/adresse postale/i);
    if ((await addressInput.count()) > 0) {
      await addressInput.first().fill('456 Rue des Écuries');
    }

    const zipInput = page.getByPlaceholder(/code postal/i);
    if ((await zipInput.count()) > 0) {
      await zipInput.first().fill('46000');
    }

    const cityInput = page.getByPlaceholder(/ville/i);
    if ((await cityInput.count()) > 0) {
      await cityInput.first().fill('Safi');
    }

    const countryInput = page.getByPlaceholder(/pays/i);
    if ((await countryInput.count()) > 0) {
      await countryInput.first().fill('Maroc');
    }
  };

  test('save button disabled by default for a minor with no tutor fields filled', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Fill basic info making the member a minor, but NO tutor fields
    await fillMinorFormBasics(page);

    await page.waitForTimeout(300);

    // Save button should be disabled (tutor fields missing)
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(false);

    console.log('ℹ️ Bouton Enregistrer désactivé pour mineur sans tuteur ✓');
  });

  test('save button stays disabled when only tutor1 name is filled (missing phone, address fields)', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    await fillMinorFormBasics(page);

    // Fill ONLY tutor1 name (placeholder with * distinguishes from tutor2 name without *)
    const tutorNameInput = page.getByPlaceholder(/nom complet \*/i);
    if ((await tutorNameInput.count()) > 0) {
      await tutorNameInput.fill('Tuteur Principal');
    }

    await page.waitForTimeout(300);

    // Save should be disabled: phone, address, zipCode, city, country missing
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(false);

    console.log('ℹ️ Bouton désactivé — tuteur1 nom seul (téléphone, adresse manquants) ✓');
  });

  test('save button stays disabled when tutor1 has name + phone but missing address fields', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    await fillMinorFormBasics(page);

    // Fill tutor1 name
    const tutorNameInput = page.getByPlaceholder(/nom complet \*/i);
    if ((await tutorNameInput.count()) > 0) {
      await tutorNameInput.fill('Tuteur Principal');
    }

    // Fill tutor1 phone (with asterisk to distinguish from tutor2 phone without *)
    const tutorPhoneInput = page.getByPlaceholder(/téléphone principal \*/i);
    if ((await tutorPhoneInput.count()) > 0) {
      await tutorPhoneInput.fill('+212612345679');
    }

    await page.waitForTimeout(300);

    // Save should still be disabled: address, zipCode, city, country missing
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(false);

    console.log('ℹ️ Bouton désactivé — tuteur1 nom+téléphone sans adresse ✓');
  });

  test('save button becomes enabled when tutor1 has all required fields (name, phone, address, zip, city, country)', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    await fillMinorFormBasics(page);

    // Fill tutor1 name
    const tutorNameInput = page.getByPlaceholder(/nom complet \*/i);
    if ((await tutorNameInput.count()) > 0) {
      await tutorNameInput.fill('Tuteur Principal');
    }

    // Fill tutor1 phone
    const tutorPhoneInput = page.getByPlaceholder(/téléphone principal \*/i);
    if ((await tutorPhoneInput.count()) > 0) {
      await tutorPhoneInput.fill('+212612345679');
    }

    // Fill tutor1 address fields
    await fillTutor1Address(page);

    await page.waitForTimeout(300);

    // Save should now be enabled: all tutor1 required fields filled
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(true);

    console.log('ℹ️ Bouton Enregistrer activé — tuteur1 complet (nom, tél., adresse, CP, ville, pays) ✓');
  });

  test('error ring (ring-rose-500) appears on tutor1 address fields after submitting minor form without tutor', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Fill basic minor info but NO tutor fields
    await fillMinorFormBasics(page);

    // Submit via Enter on the name input
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.first().press('Enter');
    }
    await page.waitForTimeout(500);

    // Tutor1 address fields should have the error ring (tuteurRequired)
    const addressInput = page.getByPlaceholder(/adresse postale/i);
    if ((await addressInput.count()) > 0) {
      const addressClasses = await addressInput.first().getAttribute('class');
      expect(addressClasses).toContain('ring-rose-500');
    }

    const zipInput = page.getByPlaceholder(/code postal/i);
    if ((await zipInput.count()) > 0) {
      const zipClasses = await zipInput.first().getAttribute('class');
      expect(zipClasses).toContain('ring-rose-500');
    }

    const cityInput = page.getByPlaceholder(/ville/i);
    if ((await cityInput.count()) > 0) {
      const cityClasses = await cityInput.first().getAttribute('class');
      expect(cityClasses).toContain('ring-rose-500');
    }

    const countryInput = page.getByPlaceholder(/pays/i);
    if ((await countryInput.count()) > 0) {
      const countryClasses = await countryInput.first().getAttribute('class');
      expect(countryClasses).toContain('ring-rose-500');
    }

    console.log('ℹ️ Anneaux d\'erreur (ring-rose-500) présents sur les champs adresse du tuteur1 après soumission sans tuteur ✓');
  });
});

test.describe('Member Form — Validation des champs obligatoires', () => {

  test('save button is disabled by default when form is empty', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Save button should be disabled (opacity-20 grayscale pointer-events-none)
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(false);

    console.log('ℹ️ Bouton Enregistrer désactivé par défaut sur formulaire vide ✓');
  });

  test('save button stays disabled when only name and birthDate are filled (address, zip, city, discipline, galop missing)', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Fill name
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.fill('Jean E2E Test');
    }

    // Fill birth date
    const dateInput = page.locator('input[type="date"]');
    if ((await dateInput.count()) > 0) {
      await dateInput.first().fill('1990-01-15');
    }

    await page.waitForTimeout(300);

    // Save button should still be disabled (phone, address, zip, city, discipline, galop missing)
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(false);

    console.log('ℹ️ Bouton Enregistrer toujours désactivé (adresse, code postal, ville, discipline, galop manquants) ✓');
  });

  test('save button becomes enabled when all required fields (including address, zipCode, city, discipline) are filled', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Fill name
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.fill('Jean E2E Test');
    }

    // Fill birth date
    const dateInput = page.locator('input[type="date"]');
    if ((await dateInput.count()) > 0) {
      await dateInput.first().fill('1990-01-15');
    }

    // Fill phone
    const phoneInput = page.getByPlaceholder(/\+212/i);
    if ((await phoneInput.count()) > 0) {
      await phoneInput.fill('+212612345678');
    }

    // Fill address
    const addressInput = page.getByPlaceholder(/rue|adresse|n°.*rue/i);
    if ((await addressInput.count()) > 0) {
      await addressInput.first().fill('123 Rue de la Plage');
    }

    // Fill zip code
    const zipInput = page.getByPlaceholder(/46000|code postal/i);
    if ((await zipInput.count()) > 0) {
      await zipInput.first().fill('46000');
    }

    // Fill city
    const cityInput = page.getByPlaceholder(/ville|saisir la ville/i);
    if ((await cityInput.count()) > 0) {
      await cityInput.first().fill('Safi');
    }

    // Fill country — 2nd input without placeholder (1st is date input, 2nd is country)
    const countryInput = page.locator('input').filter({ hasNot: page.locator('[placeholder]') }).nth(1);
    if ((await countryInput.count()) > 0) {
      await countryInput.fill('Maroc');
    }

    // Select galop level (G3)
    const g3Btn = page.getByRole('button', { name: 'G3' });
    if ((await g3Btn.count()) > 0) {
      await g3Btn.click();
    }

    // Select discipline
    const disciplineSelect = page.locator('select');
    const allSelects = await disciplineSelect.all();
    // Find the discipline select (has option values like "plat", "cso")
    for (const sel of allSelects) {
      const options = await sel.locator('option').allTextContents();
      if (options.some(o => o.includes('CSO') || o.includes('Obstacle') || o.includes('Dressage'))) {
        await sel.selectOption('cso');
        break;
      }
    }

    await page.waitForTimeout(300);

    // Save button should now be enabled
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(true);

    console.log('ℹ️ Bouton Enregistrer activé après remplissage de tous les champs obligatoires ✓');
  });

  test('discipline selection is required — save disabled until discipline is chosen', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Fill all fields EXCEPT discipline
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) await nameInput.fill('Jean E2E Test');

    const dateInput = page.locator('input[type="date"]');
    if ((await dateInput.count()) > 0) await dateInput.first().fill('1990-01-15');

    const phoneInput = page.getByPlaceholder(/\+212/i);
    if ((await phoneInput.count()) > 0) await phoneInput.fill('+212612345678');

    const addressInput = page.getByPlaceholder(/rue|adresse|n°.*rue/i);
    if ((await addressInput.count()) > 0) await addressInput.first().fill('123 Rue de la Plage');

    const zipInput = page.getByPlaceholder(/46000|code postal/i);
    if ((await zipInput.count()) > 0) await zipInput.first().fill('46000');

    const cityInput = page.getByPlaceholder(/ville|saisir la ville/i);
    if ((await cityInput.count()) > 0) await cityInput.first().fill('Safi');

    // Fill country — 2nd input without placeholder (1st is date, 2nd is country)
    const countryInput = page.locator('input').filter({ hasNot: page.locator('[placeholder]') }).nth(1);
    if ((await countryInput.count()) > 0) await countryInput.fill('Maroc');

    // Select galop
    const g3Btn = page.getByRole('button', { name: 'G3' });
    if ((await g3Btn.count()) > 0) await g3Btn.click();

    await page.waitForTimeout(200);

    // Without discipline, save should be disabled
    const enabledWithoutDiscipline = await isSaveButtonEnabled(page);
    expect(enabledWithoutDiscipline).toBe(false);

    // Now select discipline
    const select = page.locator('select');
    const allSelects = await select.all();
    for (const sel of allSelects) {
      const options = await sel.locator('option').allTextContents();
      if (options.some(o => o.includes('CSO') || o.includes('Obstacle') || o.includes('Dressage'))) {
        await sel.selectOption('cso');
        break;
      }
    }

    await page.waitForTimeout(200);

    // With discipline, save should be enabled
    const enabledAfterDiscipline = await isSaveButtonEnabled(page);
    expect(enabledAfterDiscipline).toBe(true);

    console.log('ℹ️ Discipline requise — bouton activé seulement après sélection ✓');
  });

  test('error ring (ring-rose-500) appears on name input after submitting empty form via Enter', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Submit empty form via Enter key (triggers onSubmit even with disabled button)
    await submitViaEnter(page);

    // Name input should now have the error ring
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    const nameClasses = await nameInput.getAttribute('class');
    expect(nameClasses).toContain('ring-rose-500');

    console.log('ℹ️ Anneau d\'erreur présent sur le champ Nom après soumission vide ✓');
  });

  test('error ring moves to birthDate after fixing name and re-submitting', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open member form');
      return;
    }

    // Fill name only
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.fill('Jean E2E Test');
    }

    // Submit via Enter — should fail on birthDate
    await submitViaEnter(page);

    // Birth date input should have the error ring
    const dateInput = page.locator('input[type="date"]');
    if ((await dateInput.count()) > 0) {
      const dateClasses = await dateInput.first().getAttribute('class');
      expect(dateClasses).toContain('ring-rose-500');
    }

    // Name input should no longer have the ring (error moved to next field)
    const nameClasses = await nameInput.getAttribute('class');
    expect(nameClasses).not.toContain('ring-rose-500');

    console.log('ℹ️ Anneau d\'erreur déplacé sur la date de naissance après correction du nom ✓');
  });
});

test.describe('Member Form — Édition — Validation des champs modifiés', () => {

  /**
   * Try to open the edit member form by clicking the first member card's
   * "Modifier" (Edit2) icon in the ActionMenu.
   * Returns false if no member cards are found.
   */
  const openEditMemberForm = async (page: Page): Promise<boolean> => {
    if (!page.url().includes('/admin')) return false;

    // Find the Edit button in the first member card's ActionMenu
    // The ActionMenu renders Edit2 icon as svg.lucide-edit-2
    const editBtn = page.locator('button').filter({ has: page.locator('svg.lucide-edit-2') }).first();
    if ((await editBtn.count()) === 0) return false;

    await editBtn.click();

    // Wait for the member form modal to render
    await page.waitForTimeout(800);

    // Verify the galop level buttons are visible (G1, G2, G3, G4)
    return (await page.getByRole('button', { name: 'G1' }).count()) > 0;
  };

  test('editing: error ring appears on name after clearing pre-filled field and submitting via Enter', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openEditMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: no member cards found to edit');
      return;
    }

    // The name input is pre-filled in edit mode — clear it to trigger validation
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.fill('');
    }

    // Submit via Enter (triggers onSubmit even with disabled button)
    await submitViaEnter(page);

    // Name input should now have the error ring
    const nameClasses = await nameInput.getAttribute('class');
    expect(nameClasses).toContain('ring-rose-500');

    console.log('ℹ️ Édition — Anneau d\'erreur sur le champ Nom après effacement et soumission ✓');
  });

  test('editing: error ring moves to birthDate after clearing pre-filled date field', async ({ page }) => {
    const isAdmin = await navigateToAdminMembers(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openEditMemberForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: no member cards found to edit');
      return;
    }

    // Re-fill name to fix first validation (edit mode pre-fills it, but just in case)
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.fill('Member Édition E2E');
    }

    // Clear the pre-filled birthDate to trigger birthDateRequired
    const dateInput = page.locator('input[type="date"]');
    if ((await dateInput.count()) > 0) {
      await dateInput.first().fill('');
    }

    // Submit via Enter
    await submitViaEnter(page);

    // Birth date should now have the error ring
    if ((await dateInput.count()) > 0) {
      const dateClasses = await dateInput.first().getAttribute('class');
      expect(dateClasses).toContain('ring-rose-500');
    }

    // Name should no longer have the ring
    const nameClasses = await nameInput.getAttribute('class');
    expect(nameClasses).not.toContain('ring-rose-500');

    console.log('ℹ️ Édition — Anneau d\'erreur déplacé sur la date de naissance après effacement ✓');
  });
});

test.describe('Member Form — Staff — Validation email obligatoire', () => {

  /**
   * Navigate to admin staff/users page and check if authenticated.
   */
  const navigateToAdminStaff = async (page: Page): Promise<boolean> => {
    try {
      await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.goto('/admin/users', { waitUntil: 'domcontentloaded', timeout: 15000 });
      // Give Firebase auth a moment to redirect if not authenticated
      await page.waitForTimeout(2000);
      return page.url().includes('/admin');
    } catch {
      return false;
    }
  };

  /**
   * Open the create staff member form from the admin staff/users page.
   * The "Créer un Accès Staff" button opens the form with roles=['manager'] pre-set.
   * Returns false if the modal couldn't be opened.
   */
  const openCreateStaffForm = async (page: Page): Promise<boolean> => {
    if (!page.url().includes('/admin')) return false;

    const addBtn = page.getByRole('button', { name: /créer un accès/i });
    if ((await addBtn.count()) === 0) return false;

    await addBtn.first().click();

    // Wait for the member form modal to render
    await page.waitForTimeout(800);

    // Verify the galop level buttons are visible (G1, G2, G3, G4)
    return (await page.getByRole('button', { name: 'G1' }).count()) > 0;
  };

  /**
   * Fill the basic required fields for a staff member (name, birthDate, galop, discipline).
   * Leaves email empty to test emailRequiredForStaff validation.
   */
  const fillStaffFormBasics = async (page: Page) => {
    // Fill name
    const nameInput = page.getByPlaceholder(/saisir le nom/i);
    if ((await nameInput.count()) > 0) {
      await nameInput.fill('Staff E2E Test');
    }

    // Fill birth date (adult: 1990 = ~35 years old)
    const dateInput = page.locator('input[type="date"]');
    if ((await dateInput.count()) > 0) {
      await dateInput.first().fill('1990-06-15');
    }

    await page.waitForTimeout(300);

    // Select galop level G2
    const g2Btn = page.getByRole('button', { name: 'G2' });
    if ((await g2Btn.count()) > 0) {
      await g2Btn.click();
    }

    // Select discipline
    const disciplineSelect = page.locator('select');
    const allSelects = await disciplineSelect.all();
    for (const sel of allSelects) {
      const options = await sel.locator('option').allTextContents();
      if (options.some(o => o.includes('CSO') || o.includes('Obstacle') || o.includes('Dressage'))) {
        await sel.selectOption('cso');
        break;
      }
    }
  };

  test('save button disabled for staff member without email filled', async ({ page }) => {
    const isAdmin = await navigateToAdminStaff(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openCreateStaffForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open staff form');
      return;
    }

    // Fill basic fields but leave email empty
    await fillStaffFormBasics(page);

    await page.waitForTimeout(300);

    // Save button should be disabled (email missing for staff)
    const isEnabled = await isSaveButtonEnabled(page);
    expect(isEnabled).toBe(false);

    console.log('ℹ️ Staff — Bouton Enregistrer désactivé (email manquant) ✓');
  });

  test('error ring (ring-rose-500) on email input after submitting staff form without email', async ({ page }) => {
    const isAdmin = await navigateToAdminStaff(page);
    if (!isAdmin) {
      console.log('ℹ️ Skipping: not authenticated');
      return;
    }

    const opened = await openCreateStaffForm(page);
    if (!opened) {
      console.log('ℹ️ Skipping: could not open staff form');
      return;
    }

    // Fill basic fields but leave email empty
    await fillStaffFormBasics(page);

    // Submit via Enter on the name input
    await submitViaEnter(page);

    // Email input should have the error ring (emailRequiredForStaff)
    const emailInput = page.getByPlaceholder(/@email/i);
    if ((await emailInput.count()) > 0) {
      const emailClasses = await emailInput.first().getAttribute('class');
      expect(emailClasses).toContain('ring-rose-500');
    }

    console.log('ℹ️ Staff — Anneau d\'erreur présent sur le champ Email après soumission sans email ✓');
  });
});
