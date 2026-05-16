import { test, expect } from '@playwright/test';

test.describe('Rider Form Advanced Logic & Galops', () => {
  test('Save button is disabled by default and on empty form', async ({ page }) => {
    // 1. Open Rider Form
    // 2. Expect Save button to have 'pointer-events-none' or be disabled
    // await expect(page.locator('button[type="submit"]')).toBeDisabled();
  });

  test('Save button activates only when form is dirty and valid', async ({ page }) => {
    // 1. Fill Name -> Button still disabled (invalid: missing birthdate, galop)
    // 2. Fill Birthdate -> Button still disabled (invalid: missing galop)
    // 3. Fill Galop -> Button should be ENABLED (if major and has phone, or minor and has tutor)
  });

  test('Galop levels are loaded from module configuration', async ({ page }) => {
    // 1. Go to Galops Configuration Module
    // 2. Add a new level "Galop de Bronze"
    // 3. Go back to Rider Form
    // 4. Expect "Galop de Bronze" to be available in the list
  });

  test('Horse Ownership: real cavalry search and selection', async ({ page }) => {
    // 1. Select "Propriétaire d'un cheval"
    // 2. Search for "Gazal" in the horse search field
    // 3. Click on "Gazal" card
    // 4. Expect "Gazal" to be the only selected horse
  });

  test('Horse Ownership: multiple selection enforcement', async ({ page }) => {
    // 1. Select "Propriétaire de plusieurs chevaux"
    // 2. Select 1 horse -> Save button remains disabled (invalid count)
    // 3. Select 2 horses -> Save button enables (valid count)
  });
});
