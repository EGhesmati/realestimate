import { test, expect } from '@playwright/test';
import { createUniqueUser, registerViaUi } from './helpers/test-helpers';

test.describe('User Settings, Privacy Persistence & Logout', () => {
  test('saves privacy toggle changes to backend and persists across reload', async ({ page }) => {
    const user = createUniqueUser('privacy');
    await registerViaUi(page, user);

    // Open Ayarlar tab and wait for GET /usersettings to hydrate
    const settingsResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/usersettings') && res.request().method() === 'GET'
    );
    await page.getByRole('button', { name: /Ayarlar/i }).first().click();
    const initialRes = await settingsResponsePromise;
    expect(initialRes.ok()).toBeTruthy();
    const initialSettings = await initialRes.json();

    // Toggle "Telefon Numarası" privacy option and wait for PUT /usersettings
    const phoneToggleCard = page
      .locator('div.group')
      .filter({ hasText: 'Telefon Numarası' })
      .first();
    await expect(phoneToggleCard).toBeVisible();

    const savePromise = page.waitForResponse(
      (res) => res.url().includes('/usersettings') && res.request().method() === 'PUT'
    );
    await phoneToggleCard.click();
    const saveRes = await savePromise;
    expect(saveRes.ok()).toBeTruthy();

    // Reload /panel -> Ayarlar and verify backend returns toggled value
    const reloadSettingsPromise = page.waitForResponse(
      (res) => res.url().includes('/usersettings') && res.request().method() === 'GET'
    );
    await page.reload();
    await page.getByRole('button', { name: /Ayarlar/i }).first().click();
    const reloadedRes = await reloadSettingsPromise;
    expect(reloadedRes.ok()).toBeTruthy();
    const reloadedSettings = await reloadedRes.json();

    expect(reloadedSettings.showPhone).toBe(!initialSettings.showPhone);
  });

  test('logs out cleanly from Ayarlar and redirects to /login', async ({ page }) => {
    const user = createUniqueUser('logout');
    await registerViaUi(page, user);

    await page.getByRole('button', { name: /Ayarlar/i }).first().click();
    await page.getByRole('button', { name: 'Çıkış Yap', exact: true }).last().click();

    await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
  });
});
