import { test, expect } from '@playwright/test';
import {
  ADMIN_CREDENTIALS,
  createUniqueUser,
  deleteListingByTitle,
  getAuthToken,
  loginViaUi,
  registerViaUi,
  TestUser,
} from './helpers/test-helpers';

async function createListingViaWizard(page: import('@playwright/test').Page, uniqueTitle: string) {
  // Open "İlan Ver" tab in /panel
  await page.getByRole('button', { name: /İlan Ver/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Yeni İlan Kaydı' })).toBeVisible();

  // Use built-in "Akıllı Doldurma" sample template to populate all valid fields
  const templateSelect = page.locator('select').first();
  await templateSelect.selectOption({ index: 1 });

  // Override title with a unique E2E identifier so assertions are deterministic
  await page.locator('#title').fill(uniqueTitle);

  // Step 1 -> Step 2 (Detaylar)
  await page.getByRole('button', { name: /İlerle/i }).click();
  await expect(page.getByText('Adım 2 / 4')).toBeVisible();

  // Step 2 -> Step 3 (Fotoğraflar)
  await page.getByRole('button', { name: /İlerle/i }).click();
  await expect(page.getByText('Adım 3 / 4')).toBeVisible();

  // Step 3 -> Step 4 (Önizleme)
  await page.getByRole('button', { name: /İlerle/i }).click();
  await expect(page.getByText('Adım 4 / 4')).toBeVisible();

  // Publish listing
  await page.getByRole('button', { name: /İlanı Yayınla/i }).click();
  await expect(page.getByRole('heading', { name: 'Başarılı!' })).toBeVisible({ timeout: 20_000 });
}

test.describe('Full-Stack Listing Lifecycle & Admin Moderation', () => {
  let seller: TestUser;
  const createdTitles: string[] = [];

  test.beforeAll(async () => {
    seller = createUniqueUser('seller');
  });

  test.afterAll(async ({ request }) => {
    if (!createdTitles.length) return;
    try {
      const token = await getAuthToken(request, seller.email, seller.password);
      for (const title of createdTitles) {
        await deleteListingByTitle(request, token, title);
      }
    } catch {
      // Ignore cleanup errors if user registration never ran
    }
  });

  test('seller creates listing -> pending -> admin approves -> live on homepage', async ({
    browser,
  }) => {
    const uniqueTitle = `E2E Onaylı Daire ${Date.now()}`;
    createdTitles.push(uniqueTitle);

    // 1. Seller context: register and create a listing
    const sellerContext = await browser.newContext({ locale: 'tr-TR' });
    const sellerPage = await sellerContext.newPage();

    await registerViaUi(sellerPage, seller);
    await createListingViaWizard(sellerPage, uniqueTitle);

    // Verify listing appears in "İlanlarım" with "Onay Bekliyor" status
    await sellerPage.getByRole('button', { name: /İlanlarım/i }).first().click();
    await expect(sellerPage.getByText(uniqueTitle)).toBeVisible({ timeout: 15_000 });
    await expect(sellerPage.getByText('Onay Bekliyor').first()).toBeVisible();

    // Verify pending listing is NOT publicly visible on homepage
    await sellerPage.goto('/');
    await expect(sellerPage.getByText(uniqueTitle)).toHaveCount(0);

    // 2. Admin context (concurrent separate browser session): approve the listing
    const adminContext = await browser.newContext({ locale: 'tr-TR' });
    const adminPage = await adminContext.newPage();

    await loginViaUi(adminPage, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    await expect(adminPage).toHaveURL(/\/admin/, { timeout: 20_000 });

    const listingCard = adminPage
      .locator('div.group')
      .filter({ hasText: uniqueTitle })
      .first();
    await expect(listingCard).toBeVisible({ timeout: 15_000 });

    await listingCard.getByRole('button', { name: 'ONAYLA', exact: true }).click();
    await expect(adminPage.getByRole('heading', { name: /İlan Onayı/i })).toBeVisible();
    await adminPage.getByRole('button', { name: 'GÖNDER', exact: true }).click();

    // Listing should leave the Pending queue
    await expect(listingCard).toHaveCount(0, { timeout: 15_000 });

    // 3. Public verification: listing is now visible on homepage and detail page works
    await sellerPage.goto('/');
    await sellerPage.locator('#filter-keyword').fill(uniqueTitle);
    await sellerPage.locator('#filter-keyword').press('Enter');

    const publicTitle = sellerPage.getByRole('heading', { name: uniqueTitle }).first();
    await expect(publicTitle).toBeVisible({ timeout: 15_000 });
    await publicTitle.click();

    await expect(sellerPage).toHaveURL(/\/listing\/\d+/);
    await expect(sellerPage.getByText(uniqueTitle).first()).toBeVisible();

    await sellerContext.close();
    await adminContext.close();
  });

  test('admin rejects a pending listing -> moves to Reddedilenler and stays hidden from homepage', async ({
    browser,
  }) => {
    const rejectTitle = `E2E Reddedilen Daire ${Date.now()}`;
    createdTitles.push(rejectTitle);

    const sellerContext = await browser.newContext({ locale: 'tr-TR' });
    const sellerPage = await sellerContext.newPage();

    await loginViaUi(sellerPage, seller.email, seller.password);
    await expect(sellerPage).toHaveURL(/\/panel/, { timeout: 20_000 });
    await createListingViaWizard(sellerPage, rejectTitle);

    const adminContext = await browser.newContext({ locale: 'tr-TR' });
    const adminPage = await adminContext.newPage();

    await loginViaUi(adminPage, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    await expect(adminPage).toHaveURL(/\/admin/, { timeout: 20_000 });

    const pendingCard = adminPage
      .locator('div.group')
      .filter({ hasText: rejectTitle })
      .first();
    await expect(pendingCard).toBeVisible({ timeout: 15_000 });

    await pendingCard.getByRole('button', { name: 'REDDET', exact: true }).click();
    await expect(adminPage.getByRole('heading', { name: /İlan Reddi/i })).toBeVisible();
    await adminPage.getByRole('button', { name: 'GÖNDER', exact: true }).click();

    // Verify it moves out of Bekleyenler and into Reddedilenler
    await expect(pendingCard).toHaveCount(0, { timeout: 15_000 });
    await adminPage.getByRole('button', { name: /Reddedilenler/i }).click();
    await expect(adminPage.getByText(rejectTitle).first()).toBeVisible({ timeout: 15_000 });

    // Rejected listing must remain hidden from public search
    await sellerPage.goto('/');
    await sellerPage.locator('#filter-keyword').fill(rejectTitle);
    await sellerPage.locator('#filter-keyword').press('Enter');
    await expect(sellerPage.getByRole('heading', { name: rejectTitle })).toHaveCount(0);

    await sellerContext.close();
    await adminContext.close();
  });
});
