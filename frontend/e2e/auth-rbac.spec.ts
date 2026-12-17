import { test, expect } from '@playwright/test';
import {
  ADMIN_CREDENTIALS,
  createUniqueUser,
  loginViaUi,
  registerViaUi,
} from './helpers/test-helpers';

test.describe('Authentication & Role-Based Access Control (RBAC)', () => {
  test('renders public pages without errors', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Gayrimenkul İlanları/i })).toBeVisible();

    await page.goto('/about');
    await expect(page.locator('body')).not.toContainText('Runtime Error');

    await page.goto('/contact');
    await expect(page.locator('body')).not.toContainText('Runtime Error');
  });

  test('shows validation and error feedback on invalid login', async ({ page }) => {
    await loginViaUi(page, 'nonexistent.user@example.com', 'WrongPass123!');
    await expect(page.locator('text=/Geçersiz|hata|bulunamadı/i').first()).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('registers a new user, persists session across reload, and blocks /admin', async ({
    page,
  }) => {
    const user = createUniqueUser('rbac');
    await registerViaUi(page, user);

    // User lands on /panel and stays authenticated after reload
    await expect(page.getByText(`${user.name} ${user.surname}`).first()).toBeVisible();
    await page.reload();
    await expect(page).toHaveURL(/\/panel/);

    // Non-admin user must not stay on /admin
    await page.goto('/admin');
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test('allows seeded admin user to log in and access /admin moderation panel', async ({ page }) => {
    await loginViaUi(page, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    await expect(page).toHaveURL(/\/admin/, { timeout: 20_000 });
    await expect(page.getByRole('button', { name: /Bekleyenler/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Reddedilenler/i })).toBeVisible();
  });
});
